package main

import (
	"log"
	"net/http"
	"os"
	"strings"
	"sync"

	"github.com/gin-gonic/gin"
)

const (
	apiKeyHeader = "X-API-Key"
	ctxOrgID     = "org_id"
	ctxAPIKeyID  = "api_key_id"
)

var (
	apiKeyOnce    sync.Once
	configuredKey string
)

// loadAPIKey reads AGENTGUARD_API_KEY once and warns if unset (dev-friendly).
func loadAPIKey() string {
	apiKeyOnce.Do(func() {
		configuredKey = strings.TrimSpace(os.Getenv("AGENTGUARD_API_KEY"))
		active := 0
		if keyStore != nil {
			active = keyStore.CountActive()
		}
		if configuredKey == "" && active == 0 {
			log.Println("WARNING: AGENTGUARD_API_KEY is not set and no API keys exist; protected routes are open (dev mode)")
		}
	})
	return configuredKey
}

// orgIDFromContext returns the authenticated org id, or empty when auth is open.
func orgIDFromContext(c *gin.Context) string {
	v, ok := c.Get(ctxOrgID)
	if !ok {
		return ""
	}
	s, _ := v.(string)
	return s
}

// APIKeyAuth validates X-API-Key / Bearer against the key table when keys exist.
// Backward compat: if AGENTGUARD_API_KEY is set and the key table is empty,
// accept that master key as org "default". If neither is configured, allow through (dev).
func APIKeyAuth() gin.HandlerFunc {
	_ = loadAPIKey()
	return func(c *gin.Context) {
		provided := extractAPIKey(c)
		activeKeys := 0
		if keyStore != nil {
			activeKeys = keyStore.CountActive()
		}
		master := loadAPIKey()

		// Key table takes precedence when it has entries.
		if activeKeys > 0 {
			if provided == "" {
				c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
				return
			}
			rec, ok := keyStore.Lookup(provided)
			if !ok {
				c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
				return
			}
			c.Set(ctxOrgID, rec.OrgID)
			c.Set(ctxAPIKeyID, rec.ID)
			c.Next()
			return
		}

		// Legacy single shared key → org "default".
		if master != "" {
			if provided == "" || provided != master {
				c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
				return
			}
			c.Set(ctxOrgID, defaultOrgID)
			c.Next()
			return
		}

		// Dev mode: open.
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
