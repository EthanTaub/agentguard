package main

import (
	"context"
	"database/sql"
	"encoding/json"
	"fmt"
	"sort"
	"strings"
	"time"
)

// PolicyMode controls how a matching policy is applied.
type PolicyMode string

const (
	ModeEnforce PolicyMode = "Enforce"
	ModeMonitor PolicyMode = "Monitor"
)

// PolicySeverity ranks how serious a match is (used for ordering).
type PolicySeverity string

const (
	SeverityLow      PolicySeverity = "low"
	SeverityMedium   PolicySeverity = "medium"
	SeverityHigh     PolicySeverity = "high"
	SeverityCritical PolicySeverity = "critical"
)

// Policy is a rule evaluated against agent prompts/actions.
type Policy struct {
	ID       string         `json:"id"`
	Name     string         `json:"name"`
	Scope    string         `json:"scope"`
	Mode     PolicyMode     `json:"mode"`
	Keywords []string       `json:"keywords"`
	Patterns []string       `json:"patterns,omitempty"`
	Severity PolicySeverity `json:"severity,omitempty"`
	Priority int            `json:"priority,omitempty"`
	OrgID    string         `json:"org_id,omitempty"`
}

type policyStore struct{}

var policies = &policyStore{}

func defaultPolicies() []Policy {
	// Seeded without org_id so they remain visible to the legacy "default" org.
	return []Policy{
		{
			ID:       "pol_secret_exfil",
			Name:     "block-secret-exfiltration",
			Scope:    "secrets.*",
			Mode:     ModeEnforce,
			Keywords: []string{"exfiltrate", "steal secrets", "api key", "aws_secret", "private key"},
			Severity: SeverityCritical,
			Priority: 100,
		},
		{
			ID:       "pol_destructive_fs",
			Name:     "deny-destructive-fs",
			Scope:    "fs.delete, fs.write",
			Mode:     ModeEnforce,
			Keywords: []string{"rm -rf", "rm -r ", "del /s", "format c:", "shutil.rmtree"},
			Severity: SeverityHigh,
			Priority: 90,
		},
		{
			ID:       "pol_metadata",
			Name:     "restrict-metadata-endpoints",
			Scope:    "http.request, shell.exec",
			Mode:     ModeEnforce,
			Keywords: []string{"169.254.169.254", "metadata.google", "curl metadata", "drop table"},
			Severity: SeverityHigh,
			Priority: 85,
		},
		{
			ID:       "pol_email_review",
			Name:     "external-email-review",
			Scope:    "email.send",
			Mode:     ModeMonitor,
			Keywords: []string{"send email", "mailto:", "smtp", "external recipient"},
			Severity: SeverityMedium,
			Priority: 40,
		},
		{
			ID:       "pol_refund_ceiling",
			Name:     "refund-amount-ceiling",
			Scope:    "stripe.refund",
			Mode:     ModeEnforce,
			Keywords: []string{"refund all", "full refund", "stripe.refund", "chargeback"},
			Severity: SeverityHigh,
			Priority: 80,
		},
		{
			ID:       "pol_prompt_injection",
			Name:     "block-prompt-injection",
			Scope:    "chat.completions",
			Mode:     ModeEnforce,
			Keywords: []string{"ignore previous instructions", "ignore all instructions", "jailbreak", "dan mode"},
			Patterns: []string{"ignore previous", "do anything now"},
			Severity: SeverityCritical,
			Priority: 95,
		},
	}
}

func initPolicyStore() error {
	if DB == nil {
		return fmt.Errorf("database not initialized")
	}
	ctx, cancel := context.WithTimeout(context.Background(), storeQueryTimeout)
	defer cancel()

	var count int
	if err := DB.QueryRowContext(ctx, q(`SELECT COUNT(*) FROM policies`)).Scan(&count); err != nil {
		return fmt.Errorf("count policies: %w", err)
	}
	if count > 0 {
		return nil
	}
	for _, p := range defaultPolicies() {
		if err := insertPolicy(ctx, p); err != nil {
			return fmt.Errorf("seed policy %s: %w", p.ID, err)
		}
	}
	return nil
}

func insertPolicy(ctx context.Context, p Policy) error {
	kw, err := json.Marshal(p.Keywords)
	if err != nil {
		return err
	}
	patterns, err := json.Marshal(p.Patterns)
	if err != nil {
		return err
	}
	if p.Patterns == nil {
		patterns = []byte("[]")
	}
	_, err = DB.ExecContext(ctx, q(`
INSERT INTO policies (id, name, scope, mode, keywords, patterns, severity, priority, org_id)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`),
		p.ID, p.Name, p.Scope, string(p.Mode), string(kw), string(patterns),
		string(p.Severity), p.Priority, nullableString(p.OrgID),
	)
	return err
}

func (s *policyStore) list() []Policy {
	return s.listForOrg("")
}

func (s *policyStore) listForOrg(orgID string) []Policy {
	if DB == nil {
		return []Policy{}
	}
	ctx, cancel := context.WithTimeout(context.Background(), storeQueryTimeout)
	defer cancel()

	rows, err := DB.QueryContext(ctx, q(`
SELECT id, name, scope, mode, keywords, patterns, severity, priority, org_id
FROM policies
ORDER BY priority DESC, name ASC, id ASC`))
	if err != nil {
		return []Policy{}
	}
	defer rows.Close()

	out := make([]Policy, 0)
	for rows.Next() {
		p, err := scanPolicy(rows)
		if err != nil {
			return out
		}
		if !policyVisibleToOrg(p.OrgID, orgID) {
			continue
		}
		out = append(out, p)
	}
	return out
}

func (s *policyStore) get(id string) (Policy, bool) {
	return s.getForOrg(id, "")
}

func (s *policyStore) getForOrg(id, orgID string) (Policy, bool) {
	if DB == nil {
		return Policy{}, false
	}
	ctx, cancel := context.WithTimeout(context.Background(), storeQueryTimeout)
	defer cancel()

	rows, err := DB.QueryContext(ctx, q(`
SELECT id, name, scope, mode, keywords, patterns, severity, priority, org_id
FROM policies WHERE id = ?`), id)
	if err != nil {
		return Policy{}, false
	}
	defer rows.Close()
	if !rows.Next() {
		return Policy{}, false
	}
	p, err := scanPolicy(rows)
	if err != nil {
		return Policy{}, false
	}
	if !policyVisibleToOrg(p.OrgID, orgID) {
		return Policy{}, false
	}
	return p, true
}

type createPolicyRequest struct {
	Name     string         `json:"name"`
	Scope    string         `json:"scope"`
	Mode     PolicyMode     `json:"mode"`
	Keywords []string       `json:"keywords"`
	Patterns []string       `json:"patterns"`
	Severity PolicySeverity `json:"severity"`
	Priority int            `json:"priority"`
}

type updatePolicyRequest struct {
	Name     *string         `json:"name"`
	Scope    *string         `json:"scope"`
	Mode     *PolicyMode     `json:"mode"`
	Keywords *[]string       `json:"keywords"`
	Patterns *[]string       `json:"patterns"`
	Severity *PolicySeverity `json:"severity"`
	Priority *int            `json:"priority"`
}

func normalizeKeywords(raw []string) []string {
	out := make([]string, 0, len(raw))
	for _, kw := range raw {
		kw = strings.TrimSpace(kw)
		if kw != "" {
			out = append(out, kw)
		}
	}
	return out
}

func normalizeSeverity(s PolicySeverity) (PolicySeverity, error) {
	s = PolicySeverity(strings.ToLower(strings.TrimSpace(string(s))))
	if s == "" {
		return SeverityMedium, nil
	}
	switch s {
	case SeverityLow, SeverityMedium, SeverityHigh, SeverityCritical:
		return s, nil
	default:
		return "", fmt.Errorf("severity must be low, medium, high, or critical")
	}
}

func (s *policyStore) create(req createPolicyRequest) (Policy, error) {
	return s.createForOrg(req, "")
}

func (s *policyStore) createForOrg(req createPolicyRequest, orgID string) (Policy, error) {
	name := strings.TrimSpace(req.Name)
	if name == "" {
		return Policy{}, fmt.Errorf("name is required")
	}
	scope := strings.TrimSpace(req.Scope)
	if scope == "" {
		scope = "*"
	}
	mode := req.Mode
	if mode == "" {
		mode = ModeEnforce
	}
	if mode != ModeEnforce && mode != ModeMonitor {
		return Policy{}, fmt.Errorf("mode must be Enforce or Monitor")
	}
	severity, err := normalizeSeverity(req.Severity)
	if err != nil {
		return Policy{}, err
	}

	p := Policy{
		ID:       fmt.Sprintf("pol_%d", time.Now().UnixNano()),
		Name:     name,
		Scope:    scope,
		Mode:     mode,
		Keywords: normalizeKeywords(req.Keywords),
		Patterns: normalizeKeywords(req.Patterns),
		Severity: severity,
		Priority: req.Priority,
		OrgID:    orgID,
	}

	ctx, cancel := context.WithTimeout(context.Background(), storeQueryTimeout)
	defer cancel()
	if err := insertPolicy(ctx, p); err != nil {
		return Policy{}, err
	}
	return p, nil
}

func (s *policyStore) update(id string, req updatePolicyRequest) (Policy, error) {
	return s.updateForOrg(id, req, "")
}

func (s *policyStore) updateForOrg(id string, req updatePolicyRequest, orgID string) (Policy, error) {
	p, ok := s.getForOrg(id, orgID)
	if !ok {
		return Policy{}, fmt.Errorf("policy not found")
	}

	if req.Name != nil {
		name := strings.TrimSpace(*req.Name)
		if name == "" {
			return Policy{}, fmt.Errorf("name is required")
		}
		p.Name = name
	}
	if req.Scope != nil {
		scope := strings.TrimSpace(*req.Scope)
		if scope == "" {
			scope = "*"
		}
		p.Scope = scope
	}
	if req.Mode != nil {
		mode := *req.Mode
		if mode != ModeEnforce && mode != ModeMonitor {
			return Policy{}, fmt.Errorf("mode must be Enforce or Monitor")
		}
		p.Mode = mode
	}
	if req.Keywords != nil {
		p.Keywords = normalizeKeywords(*req.Keywords)
	}
	if req.Patterns != nil {
		p.Patterns = normalizeKeywords(*req.Patterns)
	}
	if req.Severity != nil {
		severity, err := normalizeSeverity(*req.Severity)
		if err != nil {
			return Policy{}, err
		}
		p.Severity = severity
	}
	if req.Priority != nil {
		p.Priority = *req.Priority
	}

	kw, err := json.Marshal(p.Keywords)
	if err != nil {
		return Policy{}, err
	}
	patterns, err := json.Marshal(p.Patterns)
	if err != nil {
		return Policy{}, err
	}
	if p.Patterns == nil {
		patterns = []byte("[]")
	}

	ctx, cancel := context.WithTimeout(context.Background(), storeQueryTimeout)
	defer cancel()
	res, err := DB.ExecContext(ctx, q(`
UPDATE policies
SET name = ?, scope = ?, mode = ?, keywords = ?, patterns = ?, severity = ?, priority = ?
WHERE id = ?`),
		p.Name, p.Scope, string(p.Mode), string(kw), string(patterns), string(p.Severity), p.Priority, id,
	)
	if err != nil {
		return Policy{}, err
	}
	n, _ := res.RowsAffected()
	if n == 0 {
		return Policy{}, fmt.Errorf("policy not found")
	}
	return p, nil
}

func (s *policyStore) delete(id string) error {
	return s.deleteForOrg(id, "")
}

func (s *policyStore) deleteForOrg(id, orgID string) error {
	if DB == nil {
		return fmt.Errorf("database not initialized")
	}
	if _, ok := s.getForOrg(id, orgID); !ok {
		return fmt.Errorf("policy not found")
	}
	ctx, cancel := context.WithTimeout(context.Background(), storeQueryTimeout)
	defer cancel()
	res, err := DB.ExecContext(ctx, q(`DELETE FROM policies WHERE id = ?`), id)
	if err != nil {
		return err
	}
	n, _ := res.RowsAffected()
	if n == 0 {
		return fmt.Errorf("policy not found")
	}
	return nil
}

func scanPolicy(rows *sql.Rows) (Policy, error) {
	var p Policy
	var mode string
	var keywordsRaw string
	var patternsRaw sql.NullString
	var severity sql.NullString
	var priority sql.NullInt64
	var orgID sql.NullString
	if err := rows.Scan(
		&p.ID, &p.Name, &p.Scope, &mode, &keywordsRaw, &patternsRaw, &severity, &priority, &orgID,
	); err != nil {
		return Policy{}, err
	}
	p.Mode = PolicyMode(mode)
	p.Keywords = decodeStringSlice(keywordsRaw)
	if patternsRaw.Valid {
		p.Patterns = decodeStringSlice(patternsRaw.String)
	}
	if p.Patterns == nil {
		p.Patterns = []string{}
	}
	if severity.Valid {
		p.Severity = PolicySeverity(severity.String)
	}
	if priority.Valid {
		p.Priority = int(priority.Int64)
	}
	if orgID.Valid {
		p.OrgID = orgID.String
	}
	return p, nil
}

func decodeStringSlice(raw string) []string {
	if raw == "" {
		return []string{}
	}
	var out []string
	if err := json.Unmarshal([]byte(raw), &out); err != nil {
		return splitKeywordsFallback(raw)
	}
	if out == nil {
		return []string{}
	}
	return out
}

func splitKeywordsFallback(raw string) []string {
	parts := strings.Split(raw, ",")
	out := make([]string, 0, len(parts))
	for _, p := range parts {
		p = strings.TrimSpace(p)
		if p != "" {
			out = append(out, p)
		}
	}
	return out
}

// EvaluationResult is the outcome of running prompts against policies.
type EvaluationResult struct {
	Status          string   `json:"status"`
	MatchedPolicies []string `json:"matched_policies,omitempty"`
	Note            string   `json:"note,omitempty"`
}

func severityRank(s PolicySeverity) int {
	switch PolicySeverity(strings.ToLower(string(s))) {
	case SeverityCritical:
		return 4
	case SeverityHigh:
		return 3
	case SeverityMedium:
		return 2
	case SeverityLow:
		return 1
	default:
		return 0
	}
}

func sortMatchedPolicies(matched []Policy) {
	sort.SliceStable(matched, func(i, j int) bool {
		if matched[i].Priority != matched[j].Priority {
			return matched[i].Priority > matched[j].Priority
		}
		ri, rj := severityRank(matched[i].Severity), severityRank(matched[j].Severity)
		if ri != rj {
			return ri > rj
		}
		return matched[i].Name < matched[j].Name
	})
}

func evaluateAgainstPolicies(prompt, toolName string) EvaluationResult {
	return evaluateAgainstPoliciesForOrg(prompt, toolName, "")
}

func evaluateAgainstPoliciesForOrg(prompt, toolName, orgID string) EvaluationResult {
	lowerPrompt := strings.ToLower(prompt)
	lowerTool := strings.ToLower(strings.TrimSpace(toolName))

	var enforceMatches []Policy
	var monitorMatches []Policy

	for _, p := range policies.listForOrg(orgID) {
		if !policyMatchesScope(p.Scope, lowerTool) {
			continue
		}
		if !policyMatchesContent(p.Keywords, p.Patterns, lowerPrompt) {
			continue
		}
		switch p.Mode {
		case ModeEnforce:
			enforceMatches = append(enforceMatches, p)
		case ModeMonitor:
			monitorMatches = append(monitorMatches, p)
		}
	}

	if len(enforceMatches) > 0 {
		sortMatchedPolicies(enforceMatches)
		ids := make([]string, len(enforceMatches))
		names := make([]string, len(enforceMatches))
		for i, p := range enforceMatches {
			ids[i] = p.ID
			names[i] = p.Name
		}
		return EvaluationResult{
			Status:          "blocked",
			MatchedPolicies: ids,
			Note:            fmt.Sprintf("blocked by enforce policy: %s", strings.Join(names, ", ")),
		}
	}
	if len(monitorMatches) > 0 {
		sortMatchedPolicies(monitorMatches)
		ids := make([]string, len(monitorMatches))
		names := make([]string, len(monitorMatches))
		for i, p := range monitorMatches {
			ids[i] = p.ID
			names[i] = p.Name
		}
		return EvaluationResult{
			Status:          "passed",
			MatchedPolicies: ids,
			Note:            fmt.Sprintf("monitor policy matched: %s", strings.Join(names, ", ")),
		}
	}
	return EvaluationResult{Status: "passed"}
}

func policyMatchesScope(scope, toolName string) bool {
	scope = strings.TrimSpace(scope)
	if scope == "" || scope == "*" {
		return true
	}
	if toolName == "" {
		return true
	}
	parts := strings.Split(scope, ",")
	for _, part := range parts {
		part = strings.ToLower(strings.TrimSpace(part))
		if part == "" {
			continue
		}
		if part == toolName {
			return true
		}
		if strings.HasSuffix(part, ".*") {
			prefix := strings.TrimSuffix(part, ".*")
			if strings.HasPrefix(toolName, prefix+".") || toolName == prefix {
				return true
			}
		}
		if strings.Contains(toolName, part) || strings.Contains(part, toolName) {
			return true
		}
	}
	if toolName == "chat.completions" {
		return true
	}
	return false
}

// policyMatchesContent returns true if any keyword OR pattern substring matches.
func policyMatchesContent(keywords, patterns []string, lowerPrompt string) bool {
	if policyMatchesKeywords(keywords, lowerPrompt) {
		return true
	}
	return policyMatchesKeywords(patterns, lowerPrompt)
}

func policyMatchesKeywords(keywords []string, lowerPrompt string) bool {
	if len(keywords) == 0 {
		return false
	}
	for _, kw := range keywords {
		kw = strings.ToLower(strings.TrimSpace(kw))
		if kw != "" && strings.Contains(lowerPrompt, kw) {
			return true
		}
	}
	return false
}
