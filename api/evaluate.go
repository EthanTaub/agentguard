package main

import (
	"fmt"
	"net/http"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/gin-gonic/gin"
)

const maxPromptChars = 20000

type evaluateRequest struct {
	Message  string `json:"message"`
	Prompt   string `json:"prompt"`
	AgentID  string `json:"agent_id"`
	ToolName string `json:"tool_name"`
}

func handleEvaluate(c *gin.Context) {
	var req evaluateRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid JSON body"})
		return
	}

	prompt := strings.TrimSpace(req.Prompt)
	if prompt == "" {
		prompt = strings.TrimSpace(req.Message)
	}
	if prompt == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "prompt or message is required"})
		return
	}
	if utf8.RuneCountInString(prompt) > maxPromptChars {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": fmt.Sprintf("prompt exceeds %d character limit", maxPromptChars),
		})
		return
	}

	agentID := req.AgentID
	if agentID == "" {
		agentID = "agt_unknown"
	}
	toolName := req.ToolName
	if toolName == "" {
		toolName = "chat.completions"
	}

	result := evaluateAgainstPolicies(prompt, toolName)

	entry := AuditLog{
		ID:        fmt.Sprintf("evt_%d", time.Now().UnixNano()),
		Timestamp: time.Now().UTC().Format("2006-01-02 15:04:05.000"),
		AgentID:   agentID,
		ToolName:  toolName,
		Prompt:    prompt,
		Status:    result.Status,
	}

	if err := appendAuditLog(entry); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "failed to persist audit log"})
		return
	}

	resp := gin.H{"status": result.Status}
	if len(result.MatchedPolicies) > 0 {
		resp["matched_policies"] = result.MatchedPolicies
	}
	if result.Note != "" {
		resp["note"] = result.Note
	}
	c.JSON(http.StatusOK, resp)
}

func handleListPolicies(c *gin.Context) {
	c.JSON(http.StatusOK, policies.list())
}

func handleCreatePolicy(c *gin.Context) {
	var req createPolicyRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid JSON body"})
		return
	}
	p, err := policies.create(req)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, p)
}

func handleLogs(c *gin.Context) {
	c.JSON(http.StatusOK, snapshotAuditLogs())
}
