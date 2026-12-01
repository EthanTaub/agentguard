package main

import (
	"net/http"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
)

const (
	rateLimitRequests = 60
	rateLimitWindow   = time.Minute
)

type ipBucket struct {
	count   int
	resetAt time.Time
}

// RateLimit returns a simple per-IP in-memory limiter (60 requests / minute).
func RateLimit() gin.HandlerFunc {
	var (
		mu      sync.Mutex
		buckets = make(map[string]*ipBucket)
	)

	return func(c *gin.Context) {
		ip := c.ClientIP()
		now := time.Now()

		mu.Lock()
		b, ok := buckets[ip]
		if !ok || now.After(b.resetAt) {
			b = &ipBucket{count: 0, resetAt: now.Add(rateLimitWindow)}
			buckets[ip] = b
		}
		b.count++
		over := b.count > rateLimitRequests
		mu.Unlock()

		if over {
			c.AbortWithStatusJSON(http.StatusTooManyRequests, gin.H{"error": "rate limit exceeded"})
			return
		}
		c.Next()
	}
}
