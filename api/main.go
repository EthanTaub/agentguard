package main

import (
	"log"
	"net/http"
	"os"
	"strings"

	"github.com/gin-gonic/gin"
)

type AuditLog struct {
	ID              string   `json:"id"`
	Timestamp       string   `json:"timestamp"`
	AgentID         string   `json:"agent_id"`
	ToolName        string   `json:"tool_name"`
	Prompt          string   `json:"prompt"`
	Status          string   `json:"status"`
	OrgID           string   `json:"org_id,omitempty"`
	MatchedPolicies []string `json:"matched_policies,omitempty"`
}

func main() {
	if err := initDB(); err != nil {
		log.Fatalf("database: %v", err)
	}
	defer closeDB()

	if err := initCredentialStore(); err != nil {
		log.Fatalf("credential store: %v", err)
	}
	// Surface missing API key warning at startup (once).
	_ = loadAPIKey()

	if err := loadAuditLogs(); err != nil {
		log.Fatalf("failed to load audit logs: %v", err)
	}
	if err := initPolicyStore(); err != nil {
		log.Fatalf("policy store: %v", err)
	}

	router := gin.New()
	router.Use(RequestLogging(), MetricsMiddleware(), gin.Recovery(), securityHeaders(), corsMiddleware())

	router.GET("/", func(c *gin.Context) {
		c.String(http.StatusOK, "AgentGuard API")
	})
	router.GET("/healthz", handleLiveness)
	router.GET("/readyz", handleReadiness)
	router.GET("/metrics", handleMetrics)

	v1 := router.Group("/v1")
	v1.Use(RateLimit())
	{
		v1.POST("/admin/api-keys", AdminCreateAPIKey)

		protected := v1.Group("")
		protected.Use(APIKeyAuth())
		{
			protected.POST("/evaluate", handleEvaluate)
			protected.GET("/logs", handleLogs)
			protected.GET("/stats", handleStats)
			protected.GET("/policies", handleListPolicies)
			protected.POST("/policies", handleCreatePolicy)
			protected.PATCH("/policies/:id", handleUpdatePolicy)
			protected.DELETE("/policies/:id", handleDeletePolicy)
		}
	}

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	if err := router.Run(":" + port); err != nil {
		log.Fatalf("server failed: %v", err)
	}
}

func handleLiveness(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"status": "ok"})
}

func handleReadiness(c *gin.Context) {
	if err := dbReady(); err != nil {
		c.JSON(http.StatusServiceUnavailable, gin.H{
			"status": "not_ready",
			"error":  err.Error(),
			"code":   CodeServiceUnavailable,
		})
		return
	}
	c.JSON(http.StatusOK, gin.H{
		"status": "ready",
		"db":     dbDriver,
	})
}

func securityHeaders() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Header("X-Content-Type-Options", "nosniff")
		c.Header("X-Frame-Options", "DENY")
		c.Header("Referrer-Policy", "no-referrer")
		c.Header("Permissions-Policy", "geolocation=(), microphone=(), camera=()")
		c.Header("Cache-Control", "no-store")
		c.Next()
	}
}

func corsMiddleware() gin.HandlerFunc {
	allowed := parseCORSOrigins(os.Getenv("CORS_ORIGINS"))
	return func(c *gin.Context) {
		origin := c.GetHeader("Origin")
		allowOrigin, ok := resolveCORSOrigin(origin, allowed)
		if ok {
			c.Header("Access-Control-Allow-Origin", allowOrigin)
			if allowOrigin != "*" {
				c.Header("Vary", "Origin")
			}
		}
		c.Header("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
		c.Header("Access-Control-Allow-Headers", "Content-Type, Authorization, X-API-Key, X-Admin-Token, X-Request-ID")
		c.Header("Access-Control-Expose-Headers", "X-Request-ID")
		if c.Request.Method == http.MethodOptions {
			c.AbortWithStatus(http.StatusNoContent)
			return
		}
		c.Next()
	}
}

func parseCORSOrigins(raw string) []string {
	raw = strings.TrimSpace(raw)
	if raw == "" {
		return []string{"*"}
	}
	parts := strings.Split(raw, ",")
	out := make([]string, 0, len(parts))
	for _, p := range parts {
		p = strings.TrimSpace(p)
		if p != "" {
			out = append(out, p)
		}
	}
	if len(out) == 0 {
		return []string{"*"}
	}
	return out
}

func resolveCORSOrigin(requestOrigin string, allowed []string) (string, bool) {
	for _, a := range allowed {
		if a == "*" {
			return "*", true
		}
	}
	if requestOrigin == "" {
		return "", false
	}
	for _, a := range allowed {
		if strings.EqualFold(a, requestOrigin) {
			return requestOrigin, true
		}
	}
	return "", false
}
