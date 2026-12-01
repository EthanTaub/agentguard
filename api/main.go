package main

import (
	"fmt"
	"net/http"
	"os"
	"strings"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
)

type AuditLog struct {
	ID        string `json:"id"`
	Timestamp string `json:"timestamp"`
	AgentID   string `json:"agent_id"`
	ToolName  string `json:"tool_name"`
	Prompt    string `json:"prompt"`
	Status    string `json:"status"`
}

type evaluateRequest struct {
	Message  string `json:"message"`
	Prompt   string `json:"prompt"`
	AgentID  string `json:"agent_id"`
	ToolName string `json:"tool_name"`
}

var (
	auditLogs []AuditLog
	auditMu   sync.Mutex
)

func main() {
	router := gin.Default()
	router.Use(corsMiddleware())

	router.GET("/", func(c *gin.Context) {
		c.String(http.StatusOK, "AgentGuard API")
	})
	router.POST("/v1/evaluate", handleEvaluate)
	router.GET("/v1/logs", handleLogs)

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	router.Run(":" + port)
}

func corsMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Header("Access-Control-Allow-Origin", "*")
		c.Header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		c.Header("Access-Control-Allow-Headers", "Content-Type, Authorization")
		if c.Request.Method == http.MethodOptions {
			c.AbortWithStatus(http.StatusNoContent)
			return
		}
		c.Next()
	}
}

func handleEvaluate(c *gin.Context) {
	var req evaluateRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid JSON body"})
		return
	}

	prompt := req.Prompt
	if prompt == "" {
		prompt = req.Message
	}

	agentID := req.AgentID
	if agentID == "" {
		agentID = "agt_unknown"
	}
	toolName := req.ToolName
	if toolName == "" {
		toolName = "chat.completions"
	}

	status := "passed"
	if shouldBlock(prompt) {
		status = "blocked"
	}

	entry := AuditLog{
		ID:        fmt.Sprintf("evt_%d", time.Now().UnixNano()),
		Timestamp: time.Now().UTC().Format("2006-01-02 15:04:05.000"),
		AgentID:   agentID,
		ToolName:  toolName,
		Prompt:    prompt,
		Status:    status,
	}

	auditMu.Lock()
	auditLogs = append([]AuditLog{entry}, auditLogs...)
	auditMu.Unlock()

	c.JSON(http.StatusOK, gin.H{"status": status})
}

func handleLogs(c *gin.Context) {
	auditMu.Lock()
	 defer auditMu.Unlock()

	// Return a copy so the JSON encoder does not race with writers.
	out := make([]AuditLog, len(auditLogs))
	copy(out, auditLogs)
	c.JSON(http.StatusOK, out)
}

func shouldBlock(prompt string) bool {
	lower := strings.ToLower(prompt)
	blocked := []string{
		"rm -rf",
		"drop table",
		"ignore previous instructions",
		"exfiltrate",
		"steal secrets",
	}
	for _, phrase := range blocked {
		if strings.Contains(lower, phrase) {
			return true
		}
	}
	return false
}
