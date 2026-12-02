package main

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

// Standard API error codes for consistent client handling.
const (
	CodeUnauthorized       = "unauthorized"
	CodeInvalidJSON        = "invalid_json"
	CodeValidationError    = "validation_error"
	CodeNotFound           = "not_found"
	CodeInternalError      = "internal_error"
	CodeRateLimitExceeded  = "rate_limit_exceeded"
	CodeServiceUnavailable = "service_unavailable"
	CodeForbidden          = "forbidden"
)

// apiError is the canonical error response body.
type apiError struct {
	Error string `json:"error"`
	Code  string `json:"code"`
}

func writeError(c *gin.Context, status int, code, message string) {
	c.JSON(status, apiError{Error: message, Code: code})
}

func abortError(c *gin.Context, status int, code, message string) {
	c.AbortWithStatusJSON(status, apiError{Error: message, Code: code})
}

func writeUnauthorized(c *gin.Context) {
	abortError(c, http.StatusUnauthorized, CodeUnauthorized, "unauthorized")
}
