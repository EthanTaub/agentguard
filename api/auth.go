package main

import (
	"log"
	"net/http"
	"os"
	"strings"
	"sync"

	"github.com/gin-gonic/gin"
)

const apiKeyHeader = "X-API-Key"

var (
	apiKeyOnce    sync.Once
	configuredKey string
)

// loadAPIKey reads AGENTGUARD_API_KEY once and warns if unset (dev-friendly).
func loadAPIKey() string {
	apiKeyOnce.Do(func() {
		configuredKey = strings.TrimSpace(os.Getenv("AGENTGUARD_API_KEY"))
		if configuredKey == "" {
			log.Println("WARNING: AGENTGUARD_API_KEY is not set; protected routes are open (dev mode)")
		}
	})
	return configuredKey
}

// APIKeyAuth requires X-API-Key or Authorization: Bearer when AGENTGUARD_API_KEY is set.
// If the env var is unset, requests are allowed through.
func APIKeyAuth() gin.HandlerFunc {
	expected := loadAPIKey()
	return func(c *gin.Context) {
		if expected == "" {
			c.Next()
			return
		}

		provided := extractAPIKey(c)
		if provided == "" || provided != expected {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
			return
		}
		c.Next()
	}
}

func extractAPIKey(c *gin.Context) string {
	if key := strings.TrimSpace(c.GetHeader(apiKeyHeader)); key != "" {
		return key
	}
	auth := strings.TrimSpace(c.GetHeader("Authorization"))
	if strings.HasPrefix(strings.ToLower(auth), "bearer ") {
		return strings.TrimSpace(auth[7:])
	}
	return ""
}
