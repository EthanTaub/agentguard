package main

import (
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"time"
)

// PolicyMode controls how a matching policy is applied.
type PolicyMode string

const (
	ModeEnforce PolicyMode = "Enforce"
	ModeMonitor PolicyMode = "Monitor"
)

// Policy is a rule evaluated against agent prompts/actions.
type Policy struct {
	ID       string     `json:"id"`
	Name     string     `json:"name"`
	Scope    string     `json:"scope"`
	Mode     PolicyMode `json:"mode"`
	Keywords []string   `json:"keywords"`
}

type policyStore struct {
	mu       sync.RWMutex
	policies []Policy
	path     string
}

var policies = &policyStore{}

func defaultPolicies() []Policy {
	return []Policy{
		{
			ID:       "pol_secret_exfil",
			Name:     "block-secret-exfiltration",
			Scope:    "secrets.*",
			Mode:     ModeEnforce,
			Keywords: []string{"exfiltrate", "steal secrets", "api key", "aws_secret", "private key"},
		},
		{
			ID:       "pol_destructive_fs",
			Name:     "deny-destructive-fs",
			Scope:    "fs.delete, fs.write",
			Mode:     ModeEnforce,
			Keywords: []string{"rm -rf", "rm -r ", "del /s", "format c:", "shutil.rmtree"},
		},
		{
			ID:       "pol_metadata",
			Name:     "restrict-metadata-endpoints",
			Scope:    "http.request, shell.exec",
			Mode:     ModeEnforce,
			Keywords: []string{"169.254.169.254", "metadata.google", "curl metadata", "drop table"},
		},
		{
			ID:       "pol_email_review",
			Name:     "external-email-review",
			Scope:    "email.send",
			Mode:     ModeMonitor,
			Keywords: []string{"send email", "mailto:", "smtp", "external recipient"},
		},
		{
			ID:       "pol_refund_ceiling",
			Name:     "refund-amount-ceiling",
			Scope:    "stripe.refund",
			Mode:     ModeEnforce,
			Keywords: []string{"refund all", "full refund", "stripe.refund", "chargeback"},
		},
		{
			ID:       "pol_prompt_injection",
			Name:     "block-prompt-injection",
			Scope:    "chat.completions",
			Mode:     ModeEnforce,
			Keywords: []string{"ignore previous instructions", "ignore all instructions", "jailbreak", "dan mode"},
		},
	}
}

func initPolicyStore() error {
	path := os.Getenv("AGENTGUARD_POLICIES_PATH")
	if path == "" {
		path = filepath.Join("data", "policies.json")
	}
	policies.path = path

	if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
		return fmt.Errorf("create policies dir: %w", err)
	}

	data, err := os.ReadFile(path)
	if err != nil {
		if !os.IsNotExist(err) {
			return fmt.Errorf("read policies: %w", err)
		}
		policies.policies = defaultPolicies()
		return policies.persistLocked()
	}

	var loaded []Policy
	if err := json.Unmarshal(data, &loaded); err != nil {
		return fmt.Errorf("parse policies: %w", err)
	}
	if len(loaded) == 0 {
		policies.policies = defaultPolicies()
		return policies.persistLocked()
	}
	policies.policies = loaded
	return nil
}

func (s *policyStore) persistLocked() error {
	data, err := json.MarshalIndent(s.policies, "", "  ")
	if err != nil {
		return err
	}
	tmp := s.path + ".tmp"
	if err := os.WriteFile(tmp, data, 0o644); err != nil {
		return err
	}
	return os.Rename(tmp, s.path)
}

func (s *policyStore) list() []Policy {
	s.mu.RLock()
	defer s.mu.RUnlock()
	out := make([]Policy, len(s.policies))
	copy(out, s.policies)
	return out
}

type createPolicyRequest struct {
	Name     string     `json:"name"`
	Scope    string     `json:"scope"`
	Mode     PolicyMode `json:"mode"`
	Keywords []string   `json:"keywords"`
}

func (s *policyStore) create(req createPolicyRequest) (Policy, error) {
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

	keywords := make([]string, 0, len(req.Keywords))
	for _, kw := range req.Keywords {
		kw = strings.TrimSpace(kw)
		if kw != "" {
			keywords = append(keywords, kw)
		}
	}

	p := Policy{
		ID:       fmt.Sprintf("pol_%d", time.Now().UnixNano()),
		Name:     name,
		Scope:    scope,
		Mode:     mode,
		Keywords: keywords,
	}

	s.mu.Lock()
	defer s.mu.Unlock()
	s.policies = append(s.policies, p)
	if err := s.persistLocked(); err != nil {
		s.policies = s.policies[:len(s.policies)-1]
		return Policy{}, err
	}
	return p, nil
}

// EvaluationResult is the outcome of running prompts against policies.
type EvaluationResult struct {
	Status          string   `json:"status"`
	MatchedPolicies []string `json:"matched_policies,omitempty"`
	Note            string   `json:"note,omitempty"`
}

func evaluateAgainstPolicies(prompt, toolName string) EvaluationResult {
	lowerPrompt := strings.ToLower(prompt)
	lowerTool := strings.ToLower(strings.TrimSpace(toolName))

	var enforceMatches []string
	var monitorMatches []string

	for _, p := range policies.list() {
		if !policyMatchesScope(p.Scope, lowerTool) {
			continue
		}
		if !policyMatchesKeywords(p.Keywords, lowerPrompt) {
			continue
		}
		switch p.Mode {
		case ModeEnforce:
			enforceMatches = append(enforceMatches, p.Name)
		case ModeMonitor:
			monitorMatches = append(monitorMatches, p.Name)
		}
	}

	if len(enforceMatches) > 0 {
		return EvaluationResult{
			Status:          "blocked",
			MatchedPolicies: enforceMatches,
			Note:            fmt.Sprintf("blocked by enforce policy: %s", strings.Join(enforceMatches, ", ")),
		}
	}
	if len(monitorMatches) > 0 {
		return EvaluationResult{
			Status:          "passed",
			MatchedPolicies: monitorMatches,
			Note:            fmt.Sprintf("monitor policy matched: %s", strings.Join(monitorMatches, ", ")),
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
		// No tool provided — apply keyword policies broadly.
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
		// Soft match: scope token contained in tool name (e.g. "shell.exec" ~ "shell").
		if strings.Contains(toolName, part) || strings.Contains(part, toolName) {
			return true
		}
	}
	// Also allow chat-style prompts to hit keyword policies whose scope is action-oriented
	// when the tool is the default chat completions path — keywords still gate the match.
	if toolName == "chat.completions" {
		return true
	}
	return false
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
