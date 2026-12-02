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

## Production deployment checklist

Use this before exposing a non-demo instance to customers. Do **not** weaken auth to make demos easier — run open/dev mode only on localhost.

### Must do

1. **Close open/dev mode** — set `AGENTGUARD_ADMIN_TOKEN` (long random secret); mint per-customer keys via `POST /v1/admin/api-keys`. Confirm unauthenticated `/v1/evaluate` and `/v1/logs` return `401`.
2. **Prefer org keys over legacy master** — once the key table has rows, leave `AGENTGUARD_API_KEY` unset (or empty). Do not share one master key across customers.
3. **Lock CORS** — set `CORS_ORIGINS` to exact dashboard origin(s), e.g. `https://app.example.com`. Do not ship production with `*`.
4. **Release mode + managed DB** — `GIN_MODE=release` and `DATABASE_URL` (Postgres). Avoid SQLite on multi-tenant hosts.
5. **Secrets in the platform vault** — store admin token, DB URL, and webhook URL in the host secret store (Render / cloud env), not in git or client bundles.
6. **Dashboard key hygiene** — treat `NEXT_PUBLIC_AGENTGUARD_API_KEY` as browser-visible. Prefer operator-entered keys in localStorage for demos only; never embed a production org key in a public frontend build.

### Should do

7. **TLS only** — terminate HTTPS at the edge; redirect HTTP. No plaintext API on the public internet.
8. **Webhook caution** — if `WEBHOOK_URL` is set, assume blocked prompts (possibly sensitive) leave your boundary; use an HTTPS endpoint you control.
9. **Backup & retention** — schedule DB backups; define how long audit prompts are kept and who can export them.
10. **Smoke auth after deploy** — health (`/healthz`, `/readyz`), then evaluate with a valid key (expect `200`) and without (expect `401`).
11. **Policy baseline** — load the starter pack in `examples/policies_starter_pack.json` (or confirm seeded defaults), then tune per customer; keep Enforce rules for injection/secrets.

### Nice to have / follow-ups

12. Key rotation runbook (revoke old row, mint new, update SDK env).
13. Shared rate limiting across replicas (Redis or edge).
14. Log redaction for known secret shapes before persistence.
15. IP allowlists or private networking for admin mint.

## Operational quick reference

```bash
# Mint an org key (admin token required)
curl -X POST https://YOUR_HOST/v1/admin/api-keys \
  -H "X-Admin-Token: $AGENTGUARD_ADMIN_TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"org_name":"Acme","name":"dashboard"}'

# Verify auth is required
curl -sS -o /dev/null -w "%{http_code}\n" https://YOUR_HOST/v1/logs
# expect 401 when keys are configured
```

Defensive evaluate fixtures (pass/block demos): `examples/demo_evaluate.py` and `examples/attack_prompts.md`.
