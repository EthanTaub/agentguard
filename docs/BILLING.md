# Billing setup (Stripe Checkout)

AgentGuard’s paid tiers (Pro / Business) are intended to use **Stripe Checkout**. This repo ships **stubs and env placeholders only** — no live secret keys and no hardcoded price IDs.

> Under-18 founders: Stripe and banks typically require an adult or company KYC. See `docs/FOUNDERS.md`.

---

## Plans (marketing)

| Tier | Intended monetization | Notes |
|------|----------------------|--------|
| **Free** | $0 during pilot | Pilot-friendly; start from dashboard Pricing CTA → Settings |
| **Pro** | Monthly subscription (dashboard lists **$49/mo**) | After pilot — API keys + longer log retention |
| **Agency Partner** (Business) | Custom / annual | Agency ICP; SSO + DPA later — start with [`PILOT.md`](PILOT.md) |

Exact dollar amounts live on the dashboard **Pricing** page (`/pricing`) and in Stripe Products — keep them in sync manually until you automate. Audience framing: [`USE_CASES.md`](USE_CASES.md).

---

## Environment variables (never commit secrets)

### Dashboard / web (Checkout redirect)

```bash
# Public-ish identifiers are OK in NEXT_PUBLIC_* only if you accept them being visible in the browser.
# Prefer server-only vars for Checkout Session creation.
STRIPE_SECRET_KEY=sk_test_...          # server only — never NEXT_PUBLIC_
STRIPE_WEBHOOK_SECRET=whsec_...        # server only
STRIPE_PRICE_ID_PRO=price_...          # Pro recurring price
STRIPE_PRICE_ID_BUSINESS=price_...     # optional; or use custom quotes
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

### API stub (`api/billing_stub.go`)

```bash
STRIPE_PRICE_ID=price_...              # generic placeholder used by the stub handler
STRIPE_SECRET_KEY=sk_test_...          # read only when you wire real Checkout; stub does not call Stripe
```

**Rules**

- Do **not** put `sk_` or `whsec_` values in source, screenshots, or git.  
- Use Stripe **test mode** until counsel/entity/bank KYC is ready.  
- Rotate any key that was ever pasted into chat or committed by mistake.

---

## Suggested Checkout flow

1. Create Products + Prices in Stripe Dashboard (Pro monthly; Business as custom or annual).  
2. Copy each Price ID into `STRIPE_PRICE_ID_PRO` / `STRIPE_PRICE_ID_BUSINESS`.  
3. Backend creates a Checkout Session (`mode=subscription`) with `success_url` / `cancel_url`.  
4. Redirect the user to `session.url`.  
5. Handle `checkout.session.completed` (and subscription lifecycle events) via webhook; map `customer` → AgentGuard org.  
6. Gate Pro features (API key issuance UI, retention) on subscription status.

Optional Go stub: `api/billing_stub.go` exposes documented handlers that return “not configured” until you mount them and add a real Stripe client. It only echoes whether `STRIPE_PRICE_ID` is set — it does **not** charge cards.

---

## Local / MVP checklist

- [ ] Stripe account under the company (or guardian-assisted)  
- [ ] Test products + prices created  
- [ ] Env vars in Render / Vercel / local `.env` (gitignored)  
- [ ] Webhook endpoint + secret in server env  
- [ ] Pricing page CTAs point to Checkout or “Contact” for Business  
- [ ] Terms / Privacy links from Checkout or signup  

## Gaps (expected)

- No production Stripe account wired in this monorepo  
- No customer portal / tax / invoicing automation yet  
- Business SSO and signed DPA are roadmap items, not Checkout SKUs by themselves
