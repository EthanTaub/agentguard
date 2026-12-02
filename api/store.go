package main

import (
	"context"
	"database/sql"
	"encoding/json"
	"fmt"
	"strconv"
	"strings"
	"time"
)

const storeQueryTimeout = 5 * time.Second

const (
	defaultLogLimit = 100
	maxLogLimit     = 500
)

// OrgStats are aggregate counters for an organization.
type OrgStats struct {
	Evaluations int `json:"evaluations"`
	Blocked     int `json:"blocked"`
	Passed      int `json:"passed"`
	Policies    int `json:"policies"`
}

// loadAuditLogs is retained for startup compatibility; logs live in the DB.
func loadAuditLogs() error {
	if DB == nil {
		return fmt.Errorf("database not initialized")
	}
	return nil
}

// appendAuditLog inserts an audit entry. Newest-first ordering is handled at read time.
func appendAuditLog(entry AuditLog) error {
	if DB == nil {
		return fmt.Errorf("database not initialized")
	}
	ctx, cancel := context.WithTimeout(context.Background(), storeQueryTimeout)
	defer cancel()

	matchedJSON, err := json.Marshal(entry.MatchedPolicies)
	if err != nil {
		return fmt.Errorf("marshal matched_policies: %w", err)
	}
	if entry.MatchedPolicies == nil {
		matchedJSON = []byte("[]")
	}

	_, err = DB.ExecContext(ctx, q(`
INSERT INTO audit_logs (id, timestamp, agent_id, tool_name, prompt, status, org_id, matched_policies)
VALUES (?, ?, ?, ?, ?, ?, ?, ?)`),
		entry.ID,
		entry.Timestamp,
		entry.AgentID,
		entry.ToolName,
		entry.Prompt,
		entry.Status,
		nullableString(entry.OrgID),
		string(matchedJSON),
	)
	if err != nil {
		return fmt.Errorf("insert audit log: %w", err)
	}
	return nil
}

// snapshotAuditLogs returns all logs newest-first.
func snapshotAuditLogs() []AuditLog {
	return snapshotAuditLogsForOrg("")
}

// snapshotAuditLogsForOrg returns logs for orgID. Empty orgID returns all rows
// (dev / open auth). The default org also includes legacy rows with null org_id.
func snapshotAuditLogsForOrg(orgID string) []AuditLog {
	return queryAuditLogs(orgID, "", "", defaultLogLimit)
}

// queryAuditLogs returns org-scoped logs with optional status and free-text filters.
func queryAuditLogs(orgID, status, search string, limit int) []AuditLog {
	if DB == nil {
		return []AuditLog{}
	}
	if limit <= 0 {
		limit = defaultLogLimit
	}
	if limit > maxLogLimit {
		limit = maxLogLimit
	}

	ctx, cancel := context.WithTimeout(context.Background(), storeQueryTimeout)
	defer cancel()

	rows, err := DB.QueryContext(ctx, q(`
SELECT id, timestamp, agent_id, tool_name, prompt, status, org_id, matched_policies
FROM audit_logs
ORDER BY timestamp DESC, id DESC`))
	if err != nil {
		return []AuditLog{}
	}
	defer rows.Close()

	status = strings.ToLower(strings.TrimSpace(status))
	search = strings.TrimSpace(search)
	searchLower := strings.ToLower(search)

	out := make([]AuditLog, 0)
	for rows.Next() {
		var e AuditLog
		var rowOrg sql.NullString
		var matchedRaw sql.NullString
		if err := rows.Scan(
			&e.ID, &e.Timestamp, &e.AgentID, &e.ToolName, &e.Prompt, &e.Status, &rowOrg, &matchedRaw,
		); err != nil {
			return out
		}
		if rowOrg.Valid {
			e.OrgID = rowOrg.String
		}
		if matchedRaw.Valid && matchedRaw.String != "" {
			_ = json.Unmarshal([]byte(matchedRaw.String), &e.MatchedPolicies)
		}
		if e.MatchedPolicies == nil {
			e.MatchedPolicies = []string{}
		}
		if !logVisibleToOrg(e.OrgID, orgID) {
			continue
		}
		if status != "" && strings.ToLower(e.Status) != status {
			continue
		}
		if searchLower != "" {
			blob := strings.ToLower(e.Prompt + " " + e.AgentID + " " + e.ToolName + " " + e.ID + " " + strings.Join(e.MatchedPolicies, " "))
			if !strings.Contains(blob, searchLower) {
				continue
			}
		}
		out = append(out, e)
		if len(out) >= limit {
			break
		}
	}
	return out
}

// orgStats returns evaluation and policy totals visible to orgID.
func orgStats(orgID string) OrgStats {
	stats := OrgStats{}
	if DB == nil {
		return stats
	}
	ctx, cancel := context.WithTimeout(context.Background(), storeQueryTimeout)
	defer cancel()

	rows, err := DB.QueryContext(ctx, q(`
SELECT status, org_id FROM audit_logs`))
	if err == nil {
		defer rows.Close()
		for rows.Next() {
			var status string
			var rowOrg sql.NullString
			if err := rows.Scan(&status, &rowOrg); err != nil {
				break
			}
			logOrg := ""
			if rowOrg.Valid {
				logOrg = rowOrg.String
			}
			if !logVisibleToOrg(logOrg, orgID) {
				continue
			}
			stats.Evaluations++
			switch strings.ToLower(status) {
			case "blocked":
				stats.Blocked++
			case "passed":
				stats.Passed++
			}
		}
	}

	stats.Policies = policies.countForOrg(orgID)
	return stats
}

func parseLimitParam(raw string) int {
	raw = strings.TrimSpace(raw)
	if raw == "" {
		return defaultLogLimit
	}
	n, err := strconv.Atoi(raw)
	if err != nil || n <= 0 {
		return defaultLogLimit
	}
	if n > maxLogLimit {
		return maxLogLimit
	}
	return n
}

func nullableString(s string) any {
	if s == "" {
		return nil
	}
	return s
}
