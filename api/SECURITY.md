# AgentGuard API — Threat Model (MVP)

Brief security notes for multi-customer productization. This is not a full audit.

## Assets

- Customer prompts and audit logs (may contain secrets or PII)
- Organization policies (enforcement rules)
- API keys (bearer credentials that unlock an org’s data plane)
- Admin token (can mint new org API keys)

## Trust boundaries

| Actor | Trust |
|-------|--------|
| Unauthenticated internet client | Untrusted |
| Client with valid org API key | Trusted for that `org_id` only |
| Holder of `AGENTGUARD_ADMIN_TOKEN` | Trusted to create orgs/keys |
| Process host / DB operator | Fully trusted |

## Auth model

1. **Org API keys** — created via `POST /v1/admin/api-keys`, stored as bcrypt hashes (`organizations` + `api_keys` tables; file fallback `data/api_keys.json` if DB is unavailable). Presented as `X-API-Key` or `Authorization: Bearer`.
2. **Legacy master key** — if `AGENTGUARD_API_KEY` is set and the key table is empty, that single key maps to org `default`.
3. **Dev open mode** — if neither master key nor table keys exist, protected routes are open (logged warning).

Authenticated requests attach `org_id` to Gin context. `GET /v1/logs` and policy CRUD/evaluate are scoped to that org. Legacy rows with empty `org_id` remain visible to org `default`.

## Controls in place

- API key auth on `/v1/*` data routes (except admin mint)
- Admin mint gated by `AGENTGUARD_ADMIN_TOKEN`
- Per-IP rate limit (60 req/min)
- Security headers: `nosniff`, `DENY` framing, `no-referrer`, restricted Permissions-Policy, `Cache-Control: no-store`
- CORS: `CORS_ORIGINS` comma-separated allowlist (default `*` for local/dev)
- Keys hashed at rest (bcrypt); plaintext returned once at creation only

## Out of scope / residual risks (gaps)

- No OAuth / SSO / session cookies; dashboard stores the API key in **localStorage** (XSS → key theft)
- No key rotation/revocation UI beyond DB `revoked` flag / manual ops
- Rate limit is in-memory per process (not shared across replicas)
- CORS default `*` is unsafe for production browser clients with credentials semantics (API uses bearer headers; still set an allowlist)
- Admin token is a long-lived shared secret (no audit trail of who minted keys)
- SQLite/file stores inherit host filesystem permissions; encrypt-at-rest is the operator’s job
- Prompt/log retention and redaction are not enforced here
- No mTLS or IP allowlists

## Operational checklist

1. Set `AGENTGUARD_ADMIN_TOKEN` and mint per-customer keys; avoid relying on open/dev mode.
2. Prefer emptying / not setting `AGENTGUARD_API_KEY` once the key table is populated.
3. Set `CORS_ORIGINS` to the dashboard origin(s) in production.
4. Run with `GIN_MODE=release` and a managed DB (`DATABASE_URL`) when multi-tenant.
5. Treat dashboard `NEXT_PUBLIC_AGENTGUARD_API_KEY` as public to the browser; prefer per-user localStorage keys for demos only.
