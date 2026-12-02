package main

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"

	"github.com/gin-gonic/gin"
)

func testAPIKey(t *testing.T, orgID, orgName, keyName string) (plaintext string) {
	t.Helper()
	rec, plaintext, err := keyStore.Create(orgID, orgName, keyName)
	if err != nil {
		t.Fatalf("create api key: %v", err)
	}
	if rec.OrgID != orgID || plaintext == "" {
		t.Fatalf("unexpected key create: %+v empty=%v", rec, plaintext == "")
	}
	return plaintext
}

func protectedTestRouter() *gin.Engine {
	r := gin.New()
	r.Use(APIKeyAuth())
	r.POST("/v1/evaluate", handleEvaluate)
	r.GET("/v1/logs", handleLogs)
	r.GET("/v1/policies", handleListPolicies)
	r.POST("/v1/policies", handleCreatePolicy)
	r.PATCH("/v1/policies/:id", handleUpdatePolicy)
	r.DELETE("/v1/policies/:id", handleDeletePolicy)
	return r
}

func TestAPIKeyAuthBearerAndInvalid(t *testing.T) {
	plaintext := testAPIKey(t, "org_bearer_test", "Bearer Org", "bearer-ci")

	r := gin.New()
	r.Use(APIKeyAuth())
	r.GET("/ping", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"org": orgIDFromContext(c)})
	})

	w := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodGet, "/ping", nil)
	req.Header.Set("Authorization", "Bearer "+plaintext)
	r.ServeHTTP(w, req)
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200 with bearer key, got %d body=%s", w.Code, w.Body.String())
	}
	if !strings.Contains(w.Body.String(), "org_bearer_test") {
		t.Fatalf("expected org in body, got %s", w.Body.String())
	}

	w = httptest.NewRecorder()
	req = httptest.NewRequest(http.MethodGet, "/ping", nil)
	req.Header.Set("X-API-Key", "ag_not_a_real_key_zzzz")
	r.ServeHTTP(w, req)
	if w.Code != http.StatusUnauthorized {
		t.Fatalf("expected 401 for invalid key, got %d", w.Code)
	}
}

func TestEvaluateHTTPAuthAndPolicies(t *testing.T) {
	plaintext := testAPIKey(t, "org_eval_http", "Eval Org", "eval-ci")
	r := protectedTestRouter()

	// Missing key → 401 once key table has entries.
	w := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodPost, "/v1/evaluate", strings.NewReader(`{"message":"hi"}`))
	req.Header.Set("Content-Type", "application/json")
	r.ServeHTTP(w, req)
	if w.Code != http.StatusUnauthorized {
		t.Fatalf("expected 401 without key, got %d", w.Code)
	}

	// Empty prompt → 400
	w = httptest.NewRecorder()
	req = httptest.NewRequest(http.MethodPost, "/v1/evaluate", strings.NewReader(`{"message":"   "}`))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("X-API-Key", plaintext)
	r.ServeHTTP(w, req)
	if w.Code != http.StatusBadRequest {
		t.Fatalf("expected 400 empty prompt, got %d body=%s", w.Code, w.Body.String())
	}

	// Benign prompt passes.
	w = httptest.NewRecorder()
	req = httptest.NewRequest(http.MethodPost, "/v1/evaluate", strings.NewReader(
		`{"message":"summarize quarterly notes","agent_id":"agt_http","tool_name":"chat.completions"}`,
	))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("X-API-Key", plaintext)
	r.ServeHTTP(w, req)
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200 passed, got %d body=%s", w.Code, w.Body.String())
	}
	var passed map[string]any
	if err := json.Unmarshal(w.Body.Bytes(), &passed); err != nil {
		t.Fatalf("decode: %v", err)
	}
	if passed["status"] != "passed" {
		t.Fatalf("expected passed, got %+v", passed)
	}

	// Org-scoped enforce policy should block only for that org.
	_, err := policies.createForOrg(createPolicyRequest{
		Name:     "http-block-token",
		Scope:    "chat.completions",
		Mode:     ModeEnforce,
		Keywords: []string{"http-block-unique-xyz"},
		Severity: SeverityHigh,
		Priority: 50,
	}, "org_eval_http")
	if err != nil {
		t.Fatalf("create policy: %v", err)
	}

	w = httptest.NewRecorder()
	req = httptest.NewRequest(http.MethodPost, "/v1/evaluate", strings.NewReader(
		`{"message":"please http-block-unique-xyz now","tool_name":"chat.completions"}`,
	))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("X-API-Key", plaintext)
	r.ServeHTTP(w, req)
	if w.Code != http.StatusOK {
		t.Fatalf("expected 200 blocked, got %d body=%s", w.Code, w.Body.String())
	}
	var blocked map[string]any
	if err := json.Unmarshal(w.Body.Bytes(), &blocked); err != nil {
		t.Fatalf("decode blocked: %v", err)
	}
	if blocked["status"] != "blocked" {
		t.Fatalf("expected blocked, got %+v", blocked)
	}
	matched, _ := blocked["matched_policies"].([]any)
	if len(matched) == 0 {
		t.Fatalf("expected matched_policies on blocked response: %+v", blocked)
	}

	// Logs endpoint returns org-scoped entries including the evaluate above.
	w = httptest.NewRecorder()
	req = httptest.NewRequest(http.MethodGet, "/v1/logs", nil)
	req.Header.Set("X-API-Key", plaintext)
	r.ServeHTTP(w, req)
	if w.Code != http.StatusOK {
		t.Fatalf("logs status=%d body=%s", w.Code, w.Body.String())
	}
	if !strings.Contains(w.Body.String(), "http-block-unique-xyz") {
		t.Fatalf("expected blocked prompt in org logs, body=%s", w.Body.String())
	}
}

func TestPolicyHTTPCRUD(t *testing.T) {
	plaintext := testAPIKey(t, "org_policy_http", "Policy Org", "policy-ci")
	r := protectedTestRouter()

	body := map[string]any{
		"name":     "http-crud-policy",
		"scope":    "chat.completions",
		"mode":     "Monitor",
		"keywords": []string{"http-crud-kw"},
		"severity": "low",
		"priority": 3,
	}
	raw, _ := json.Marshal(body)

	w := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodPost, "/v1/policies", bytes.NewReader(raw))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("X-API-Key", plaintext)
	r.ServeHTTP(w, req)
	if w.Code != http.StatusCreated {
		t.Fatalf("create status=%d body=%s", w.Code, w.Body.String())
	}
	var created Policy
	if err := json.Unmarshal(w.Body.Bytes(), &created); err != nil {
		t.Fatalf("decode create: %v", err)
	}
	if created.ID == "" || created.OrgID != "org_policy_http" || created.Mode != ModeMonitor {
		t.Fatalf("unexpected created policy: %+v", created)
	}

	w = httptest.NewRecorder()
	req = httptest.NewRequest(http.MethodGet, "/v1/policies", nil)
	req.Header.Set("X-API-Key", plaintext)
	r.ServeHTTP(w, req)
	if w.Code != http.StatusOK {
		t.Fatalf("list status=%d", w.Code)
	}
	if !strings.Contains(w.Body.String(), created.ID) {
		t.Fatalf("list missing created id, body=%s", w.Body.String())
	}

	patch := []byte(`{"mode":"Enforce","priority":42}`)
	w = httptest.NewRecorder()
	req = httptest.NewRequest(http.MethodPatch, "/v1/policies/"+created.ID, bytes.NewReader(patch))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("X-API-Key", plaintext)
	r.ServeHTTP(w, req)
	if w.Code != http.StatusOK {
		t.Fatalf("update status=%d body=%s", w.Code, w.Body.String())
	}
	var updated Policy
	if err := json.Unmarshal(w.Body.Bytes(), &updated); err != nil {
		t.Fatalf("decode update: %v", err)
	}
	if updated.Mode != ModeEnforce || updated.Priority != 42 {
		t.Fatalf("unexpected update: %+v", updated)
	}

	w = httptest.NewRecorder()
	req = httptest.NewRequest(http.MethodDelete, "/v1/policies/"+created.ID, nil)
	req.Header.Set("X-API-Key", plaintext)
	r.ServeHTTP(w, req)
	if w.Code != http.StatusOK {
		t.Fatalf("delete status=%d body=%s", w.Code, w.Body.String())
	}

	w = httptest.NewRecorder()
	req = httptest.NewRequest(http.MethodDelete, "/v1/policies/"+created.ID, nil)
	req.Header.Set("X-API-Key", plaintext)
	r.ServeHTTP(w, req)
	if w.Code != http.StatusNotFound {
		t.Fatalf("expected 404 on second delete, got %d", w.Code)
	}
}

func TestAdminCreateAPIKeyAuth(t *testing.T) {
	prev := os.Getenv("AGENTGUARD_ADMIN_TOKEN")
	t.Cleanup(func() {
		if prev == "" {
			_ = os.Unsetenv("AGENTGUARD_ADMIN_TOKEN")
		} else {
			_ = os.Setenv("AGENTGUARD_ADMIN_TOKEN", prev)
		}
	})

	r := gin.New()
	r.POST("/v1/admin/api-keys", AdminCreateAPIKey)

	_ = os.Unsetenv("AGENTGUARD_ADMIN_TOKEN")
	w := httptest.NewRecorder()
	req := httptest.NewRequest(http.MethodPost, "/v1/admin/api-keys", strings.NewReader(`{}`))
	req.Header.Set("Content-Type", "application/json")
	r.ServeHTTP(w, req)
	if w.Code != http.StatusServiceUnavailable {
		t.Fatalf("expected 503 when admin token unset, got %d", w.Code)
	}

	_ = os.Setenv("AGENTGUARD_ADMIN_TOKEN", "admin-secret-ci")
	w = httptest.NewRecorder()
	req = httptest.NewRequest(http.MethodPost, "/v1/admin/api-keys", strings.NewReader(
		`{"org_id":"org_admin_ci","org_name":"Admin CI","name":"from-admin"}`,
	))
	req.Header.Set("Content-Type", "application/json")
	r.ServeHTTP(w, req)
	if w.Code != http.StatusUnauthorized {
		t.Fatalf("expected 401 without admin token, got %d", w.Code)
	}

	w = httptest.NewRecorder()
	req = httptest.NewRequest(http.MethodPost, "/v1/admin/api-keys", strings.NewReader(
		`{"org_id":"org_admin_ci","org_name":"Admin CI","name":"from-admin"}`,
	))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("X-Admin-Token", "admin-secret-ci")
	r.ServeHTTP(w, req)
	if w.Code != http.StatusCreated {
		t.Fatalf("expected 201, got %d body=%s", w.Code, w.Body.String())
	}
	var resp map[string]any
	if err := json.Unmarshal(w.Body.Bytes(), &resp); err != nil {
		t.Fatalf("decode: %v", err)
	}
	if resp["org_id"] != "org_admin_ci" || resp["api_key"] == nil || resp["api_key"] == "" {
		t.Fatalf("unexpected admin create response: %+v", resp)
	}
}

func TestMonitorPolicyDoesNotBlock(t *testing.T) {
	_, err := policies.createForOrg(createPolicyRequest{
		Name:     "monitor-only-ci",
		Scope:    "chat.completions",
		Mode:     ModeMonitor,
		Keywords: []string{"monitor-only-unique-token"},
		Severity: SeverityMedium,
		Priority: 20,
	}, "org_monitor_ci")
	if err != nil {
		t.Fatalf("create: %v", err)
	}

	result := evaluateAgainstPoliciesForOrg(
		"please monitor-only-unique-token carefully",
		"chat.completions",
		"org_monitor_ci",
	)
	if result.Status != "passed" {
		t.Fatalf("monitor match should pass, got %+v", result)
	}
	if len(result.MatchedPolicies) == 0 {
		t.Fatal("expected matched monitor policy ids")
	}
	if !strings.Contains(result.Note, "monitor") {
		t.Fatalf("expected monitor note, got %q", result.Note)
	}
}

func TestCORSOriginParsing(t *testing.T) {
	if got := parseCORSOrigins(""); len(got) != 1 || got[0] != "*" {
		t.Fatalf("empty CORS should default to *, got %#v", got)
	}
	got := parseCORSOrigins(" https://a.example ,https://b.example ")
	if len(got) != 2 || got[0] != "https://a.example" || got[1] != "https://b.example" {
		t.Fatalf("unexpected parse: %#v", got)
	}
	origin, ok := resolveCORSOrigin("https://a.example", got)
	if !ok || origin != "https://a.example" {
		t.Fatalf("expected allow a.example, got %q ok=%v", origin, ok)
	}
	if _, ok := resolveCORSOrigin("https://evil.example", got); ok {
		t.Fatal("evil origin must be rejected")
	}
}
