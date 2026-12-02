package main

import (
	"fmt"
	"regexp"
	"strings"
)

// SecretDetector is a built-in pattern that runs alongside org policies.
type SecretDetector struct {
	ID       string
	Name     string
	Severity PolicySeverity
	Priority int
	re       *regexp.Regexp
}

// builtInDetectors are always-on enforce rules for high-confidence secret leaks.
var builtInDetectors = []SecretDetector{
	{
		ID:       "det_aws_access_key",
		Name:     "aws-access-key-id",
		Severity: SeverityCritical,
		Priority: 200,
		re:       regexp.MustCompile(`\b(AKIA|ASIA)[A-Z0-9]{16}\b`),
	},
	{
		ID:       "det_aws_secret_key",
		Name:     "aws-secret-access-key",
		Severity: SeverityCritical,
		Priority: 200,
		re:       regexp.MustCompile(`(?i)\baws[_-]?(?:secret)?[_-]?(?:access)?[_-]?key\b[^A-Za-z0-9/+=]{0,20}([A-Za-z0-9/+=]{40})`),
	},
	{
		ID:       "det_bearer_token",
		Name:     "bearer-token",
		Severity: SeverityCritical,
		Priority: 195,
		re:       regexp.MustCompile(`(?i)\bbearer\s+[A-Za-z0-9\-._~+/]+=*`),
	},
	{
		ID:       "det_private_key",
		Name:     "private-key-header",
		Severity: SeverityCritical,
		Priority: 200,
		re:       regexp.MustCompile(`-----BEGIN (?:RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----`),
	},
	{
		ID:       "det_github_token",
		Name:     "github-token",
		Severity: SeverityCritical,
		Priority: 190,
		re:       regexp.MustCompile(`\b(gh[pousr]_|github_pat_)[A-Za-z0-9_]{20,}\b`),
	},
	{
		ID:       "det_slack_token",
		Name:     "slack-token",
		Severity: SeverityHigh,
		Priority: 185,
		re:       regexp.MustCompile(`\bxox[baprs]-[A-Za-z0-9-]{10,}\b`),
	},
	{
		ID:       "det_generic_api_key_assign",
		Name:     "api-key-assignment",
		Severity: SeverityHigh,
		Priority: 170,
		re:       regexp.MustCompile(`(?i)\b(?:api[_-]?key|secret[_-]?key|access[_-]?token)\s*[:=]\s*['"]?[A-Za-z0-9_\-]{20,}`),
	},
}

func runBuiltInDetectors(prompt string) []Policy {
	matched := make([]Policy, 0)
	for _, d := range builtInDetectors {
		if d.re == nil || !d.re.MatchString(prompt) {
			continue
		}
		matched = append(matched, Policy{
			ID:       d.ID,
			Name:     d.Name,
			Scope:    "*",
			Mode:     ModeEnforce,
			Severity: d.Severity,
			Priority: d.Priority,
		})
	}
	return matched
}

// compilePattern compiles a policy pattern as regex when possible.
// Patterns prefixed with "re:" are always treated as regex (prefix stripped).
// Unprefixed patterns that fail to compile fall back to literal substring match.
func compilePattern(raw string, caseSensitive bool) (re *regexp.Regexp, literal string, ok bool) {
	raw = strings.TrimSpace(raw)
	if raw == "" {
		return nil, "", false
	}

	asRegex := false
	pattern := raw
	if strings.HasPrefix(strings.ToLower(raw), "re:") {
		asRegex = true
		pattern = strings.TrimSpace(raw[3:])
		if pattern == "" {
			return nil, "", false
		}
	}

	flags := ""
	if !caseSensitive {
		flags = "(?i)"
	}

	if asRegex {
		compiled, err := regexp.Compile(flags + pattern)
		if err != nil {
			return nil, "", false
		}
		return compiled, "", true
	}

	// Prefer regex for patterns that look intentional (contain metacharacters).
	if looksLikeRegex(pattern) {
		compiled, err := regexp.Compile(flags + pattern)
		if err == nil {
			return compiled, "", true
		}
	}

	// Safe fallback: literal substring (still honors case rules via caller).
	return nil, pattern, true
}

func looksLikeRegex(s string) bool {
	for _, r := range s {
		switch r {
		case '.', '*', '+', '?', '[', ']', '(', ')', '{', '}', '|', '^', '$', '\\':
			return true
		}
	}
	return false
}

func patternMatchNote(names []string) string {
	return fmt.Sprintf("blocked by enforce policy: %s", strings.Join(names, ", "))
}
