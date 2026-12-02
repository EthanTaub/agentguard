package main

import (
	"net/http"
	"os"

	"github.com/gin-gonic/gin"
)

// Billing stub handlers for future Stripe Checkout wiring.
//
// DO NOT hardcode Stripe secrets or live price IDs. Use environment variables only:
//
//	STRIPE_PRICE_ID   — placeholder Price ID (e.g. price_xxx from Stripe Dashboard)
//	STRIPE_SECRET_KEY — optional; never log or commit; stub does not call Stripe
//
// Mount example (when ready — not registered by default to avoid changing API auth/DB):
//
//	r.GET("/v1/billing/status", handleBillingStatus)
//	r.POST("/v1/billing/checkout-session", handleBillingCheckoutStub)
//
// See docs/BILLING.md.

type billingStatusResponse struct {
	Configured bool   `json:"configured"`
	Provider   string `json:"provider"`
	PriceIDSet bool   `json:"price_id_set"`
	Message    string `json:"message"`
}

// handleBillingStatus reports whether billing env placeholders are present.
// It never returns secret values.
func handleBillingStatus(c *gin.Context) {
	priceID := os.Getenv("STRIPE_PRICE_ID")
	secretSet := os.Getenv("STRIPE_SECRET_KEY") != ""

	c.JSON(http.StatusOK, billingStatusResponse{
		Configured: priceID != "" && secretSet,
		Provider:   "stripe",
		PriceIDSet: priceID != "",
		Message:    "Billing stub only — Checkout not implemented. Set STRIPE_PRICE_ID and STRIPE_SECRET_KEY; see docs/BILLING.md.",
	})
}

// handleBillingCheckoutStub is a placeholder for creating a Stripe Checkout Session.
// It refuses to proceed without STRIPE_PRICE_ID and does not call Stripe.
func handleBillingCheckoutStub(c *gin.Context) {
	priceID := os.Getenv("STRIPE_PRICE_ID")
	if priceID == "" {
		c.JSON(http.StatusServiceUnavailable, gin.H{
			"error":   "billing not configured",
			"code":    CodeServiceUnavailable,
			"message": "Set STRIPE_PRICE_ID (and STRIPE_SECRET_KEY when implementing Checkout). No secrets are hardcoded.",
		})
		return
	}

	c.JSON(http.StatusNotImplemented, gin.H{
		"error":           "not implemented",
		"code":            "not_implemented",
		"message":         "Checkout Session creation is stubbed. Wire the Stripe SDK using STRIPE_SECRET_KEY server-side only.",
		"stripe_price_id": "set", // do not echo the raw ID if you prefer; presence only
		"docs":            "docs/BILLING.md",
	})
}
