package main

import (
	"net/http"
	"sync/atomic"

	"github.com/gin-gonic/gin"
)

var (
	metricRequestsTotal   atomic.Uint64
	metricRequestsOK      atomic.Uint64
	metricRequests4xx     atomic.Uint64
	metricRequests5xx     atomic.Uint64
	metricEvaluateTotal   atomic.Uint64
	metricEvaluateBlocked atomic.Uint64
)

// MetricsMiddleware counts HTTP requests by status class.
func MetricsMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Next()
		metricRequestsTotal.Add(1)
		status := c.Writer.Status()
		switch {
		case status >= 500:
			metricRequests5xx.Add(1)
		case status >= 400:
			metricRequests4xx.Add(1)
		default:
			metricRequestsOK.Add(1)
		}
		if c.FullPath() == "/v1/evaluate" || c.Request.URL.Path == "/v1/evaluate" {
			metricEvaluateTotal.Add(1)
			// Status on evaluate responses is in the JSON body; blocked still returns 200.
			// Callers can also watch application logs for blocked events.
		}
	}
}

func recordEvaluateBlocked() {
	metricEvaluateBlocked.Add(1)
}

func handleMetrics(c *gin.Context) {
	c.JSON(http.StatusOK, gin.H{
		"requests_total":    metricRequestsTotal.Load(),
		"requests_2xx_3xx":  metricRequestsOK.Load(),
		"requests_4xx":      metricRequests4xx.Load(),
		"requests_5xx":      metricRequests5xx.Load(),
		"evaluate_total":    metricEvaluateTotal.Load(),
		"evaluate_blocked":  metricEvaluateBlocked.Load(),
		"database_driver":   dbDriver,
	})
}
