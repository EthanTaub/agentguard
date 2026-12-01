package main

import (
	"log"
	"net/http"
	"os"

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

func main() {
	// Surface missing API key warning at startup (once).
	_ = loadAPIKey()

	if err := loadAuditLogs(); err != nil {
		log.Fatalf("failed to load audit logs: %v", err)
	}
	if err := initPolicyStore(); err != nil {
		log.Fatalf("policy store: %v", err)
	}

	router := gin.New()
	router.Use(RequestLogging(), gin.Recovery(), corsMiddleware())

	router.GET("/", func(c *gin.Context) {
		c.String(http.StatusOK, "AgentGuard API")
	})
	router.GET("/healthz", handleHealth)
	router.GET("/readyz", handleHealth)

	v1 := router.Group("/v1")
	v1.Use(RateLimit())
	{
		protected := v1.Group("")
		protected.Use(APIKeyAuth())
		{
			protected.POST("/evaluate", handleEvaluate)
			protected.GET("/logs", handleLogs)
			protected.GET("/policies", handleListPolicies)
			protected.POST("/policies", handleCreatePolicy)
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

func handleHealth(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{"status": "ok"})
}

func corsMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Header("Access-Control-Allow-Origin", "*")
		c.Header("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
		c.Header("Access-Control-Allow-Headers", "Content-Type, Authorization, X-API-Key, X-Request-ID")
		c.Header("Access-Control-Expose-Headers", "X-Request-ID")
		if c.Request.Method == http.MethodOptions {
			c.AbortWithStatus(http.StatusNoContent)
			return
		}
		c.Next()
	}
}
