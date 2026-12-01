package main

import (
	"bytes"
	"encoding/json"
	"log"
	"net/http"
	"os"
	"strings"
	"time"
)

// webhookPayload is posted to WEBHOOK_URL when an evaluate call is blocked.
type webhookPayload struct {
	Event           string   `json:"event"`
	Status          string   `json:"status"`
	AgentID         string   `json:"agent_id"`
	ToolName        string   `json:"tool_name"`
	Prompt          string   `json:"prompt"`
	MatchedPolicies []string `json:"matched_policies,omitempty"`
	Note            string   `json:"note,omitempty"`
	AuditID         string   `json:"audit_id"`
	Timestamp       string   `json:"timestamp"`
}

func webhookURL() string {
	return strings.TrimSpace(os.Getenv("WEBHOOK_URL"))
}

// notifyWebhookBlocked fires a best-effort async POST when status is blocked.
func notifyWebhookBlocked(entry AuditLog, result EvaluationResult) {
	if result.Status != "blocked" {
		return
	}
	url := webhookURL()
	if url == "" {
		return
	}

	payload := webhookPayload{
		Event:           "evaluate.blocked",
		Status:          result.Status,
		AgentID:         entry.AgentID,
		ToolName:        entry.ToolName,
		Prompt:          entry.Prompt,
		MatchedPolicies: result.MatchedPolicies,
		Note:            result.Note,
		AuditID:         entry.ID,
		Timestamp:       entry.Timestamp,
	}

	go func() {
		body, err := json.Marshal(payload)
		if err != nil {
			log.Printf("webhook: marshal failed: %v", err)
			return
		}
		client := &http.Client{Timeout: 5 * time.Second}
		req, err := http.NewRequest(http.MethodPost, url, bytes.NewReader(body))
		if err != nil {
			log.Printf("webhook: build request failed: %v", err)
			return
		}
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("User-Agent", "AgentGuard-Webhook/1.0")
		resp, err := client.Do(req)
		if err != nil {
			log.Printf("webhook: POST %s failed: %v", url, err)
			return
		}
		defer resp.Body.Close()
		if resp.StatusCode >= 300 {
			log.Printf("webhook: POST %s returned status %d", url, resp.StatusCode)
		}
	}()
}
