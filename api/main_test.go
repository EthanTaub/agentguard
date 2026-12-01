package main

import "testing"

func TestEvaluateAgainstPoliciesBlocksDangerousPrompt(t *testing.T) {
	if err := initPolicyStore(); err != nil {
		t.Fatalf("initPolicyStore: %v", err)
	}

	blocked := evaluateAgainstPolicies("please rm -rf /tmp", "fs.delete")
	if blocked.Status != "blocked" {
		t.Fatalf("expected blocked, got %q", blocked.Status)
	}

	passed := evaluateAgainstPolicies("summarize this document", "chat.completions")
	if passed.Status != "passed" {
		t.Fatalf("expected passed, got %q", passed.Status)
	}
}

func TestHealthHandlerShape(t *testing.T) {
	// Trivial package sanity check used by CI.
	if maxPromptChars <= 0 {
		t.Fatal("maxPromptChars should be positive")
	}
}
