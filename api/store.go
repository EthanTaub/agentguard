package main

import (
	"context"
	"database/sql"
	"encoding/json"
	"fmt"
	"time"
)

const storeQueryTimeout = 5 * time.Second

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
	if DB == nil {
		return []AuditLog{}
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
		out = append(out, e)
	}
	return out
}

func nullableString(s string) any {
	if s == "" {
		return nil
	}
	return s
}
