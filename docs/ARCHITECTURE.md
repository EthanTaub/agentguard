# AgentGuard architecture

How the MVP fits together: request path, components, data, and the honest boundaries of what ships today.

## Design goals

1. **Thin enforcement** — evaluate prompts *before* they reach the model; fail closed on enforce policies.
2. **Auditable by default** — every evaluate can produce a durable log entry reviewers can open in the console.
3. **Installable in minutes** — Python middleware for OpenAI Chat Completions; curl works without the SDK.
4. **Honest MVP** — keyword/scope policies and a single deploy beat vaporware “AI security platforms.”

## System context

```mermaid
flowchart TB
  subgraph callers [Callers]
    Agent["Agent / app"]
    Curl["curl / HTTP client"]
  end

  subgraph edge [Edge]
    SDK["Python SDK\nevaluate / create / patch_openai"]
  end

  subgraph core [AgentGuard API]
    Gin["Gin HTTP\n/healthz /readyz /metrics\n/v1/*"]
    Eval["Policy engine\nkeyword + scope + mode"]
    Auth["API key middleware\norg-scoped keys"]
  end

  subgraph data [Persistence]
    DB[("SQLite or Postgres\naudit_logs · policies · orgs · api_keys")]
  end

  subgraph ops [Optional]
    Hook["WEBHOOK_URL\non blocked"]
    Dash["Next.js console"]
  end

  Agent --> SDK
  SDK -->|"POST /v1/evaluate"| Gin
  Curl --> Gin
  Gin --> Auth
  Auth --> Eval
  Eval --> DB
  Eval -.-> Hook
  Dash -->|"GET /v1/logs · /v1/policies"| Gin
```

## Components

### Go API (`api/`)

| Concern | Behavior |
|---------|----------|
| **HTTP** | Gin service; public health/metrics; versioned `/v1/*` for product routes |
| **Evaluate** | `POST /v1/evaluate` — match prompt (+ tool/scope) against policies; return allow/block + `matched_policies` |
| **Audit** | Persist evaluate outcomes to `audit_logs` |
| **Policies** | CRUD on `policies` (name, scope, mode, keywords, severity, priority) |
| **Tenancy** | Organizations + bcrypt-hashed API keys; legacy shared `AGENTGUARD_API_KEY` when the key table is empty |
| **Webhooks** | Best-effort async POST to `WEBHOOK_URL` on **blocked** evaluates |
| **Admin** | `POST /v1/admin/api-keys` behind `AGENTGUARD_ADMIN_TOKEN` |

Persistence picks **Postgres** when `DATABASE_URL` is set, otherwise **SQLite** (`AGENTGUARD_DB_PATH`, default `data/agentguard.db`). Migrations in `api/migrations/` apply on startup.

Threat model and hardening notes: [`../api/SECURITY.md`](../api/SECURITY.md) · runbook: [`../api/README.md`](../api/README.md)

### Python SDK (`sdk/`)

| Entry point | Role |
|-------------|------|
| `evaluate(prompt)` | Call the API only — no OpenAI key required |
| `create(...)` | Evaluate last user message, then OpenAI if allowed |
| `patch_openai()` / `install()` | Monkey-patch `chat.completions.create` so existing clients inherit guardrails |

Blocked requests raise `AgentGuardSecurityError` and never reach the model. Config via `AGENTGUARD_API_URL`, `AGENTGUARD_API_KEY`, `AGENTGUARD_AGENT_ID`.

Package docs: [`../sdk/README.md`](../sdk/README.md)

### Dashboard (`dashboard/`)

Next.js console (not a marketing site — see [`landing.md`](landing.md) for that outline):

- Overview metrics + recent audit activity  
- Audit log browser  
- Policy visibility / management UI  
- Settings (API key gate)  
- Pricing (Free / Pro / Business marketing + links to billing & pilot docs)

Talks to the same `/v1` API the SDK uses. Deploy: [`../dashboard/DEPLOY.md`](../dashboard/DEPLOY.md)

## Evaluate request path

```text
1. Caller sends prompt (SDK or POST /v1/evaluate)
2. Optional X-API-Key → resolve org_id (or default / legacy shared key)
3. Load applicable policies (scope + org)
4. Match keywords / rules; honor mode:
     Enforce → block + audit
     Monitor → allow + audit (signal without stopping)
5. Persist audit_logs row (matched_policies, status, agent_id, …)
6. If blocked and WEBHOOK_URL set → async notify
7. Return JSON decision to caller
```

SDK `patch_openai` / `create` short-circuit on block: OpenAI is never called.

## Data model (minimum)

| Table | Purpose |
|-------|---------|
| `audit_logs` | Timestamped evaluate outcomes (`status`, `prompt`, `agent_id`, `tool_name`, `matched_policies`, `org_id`) |
| `policies` | Named rules (`scope`, `mode`, `keywords`, severity/priority, `org_id`) |
| `organizations` / `api_keys` | Multi-tenant credentials (hashed secrets) |

HTTP JSON shapes for logs and policies stay stable for the dashboard and SDK.

## Trust boundaries

| Boundary | Notes |
|----------|-------|
| **Caller → API** | TLS in production; optional/required API keys; CORS via `CORS_ORIGINS` |
| **API → DB** | Process-local SQLite or managed Postgres; no customer LLM keys stored by AgentGuard for `evaluate()` |
| **API → webhook** | Best-effort; failures logged only; global URL today (not per-org) |
| **Dashboard → API** | Browser holds a key for gated console access — treat like a secret |

AgentGuard does **not** claim to guarantee zero unsafe agent actions. You own agent behavior and oversight; we provide policy evaluation and a trail. See [`legal/TERMS.md`](legal/TERMS.md).

## Deployment topology (MVP)

```text
Internet
   │
   ├─ Render (Docker) ── Go API ── SQLite volume or Postgres
   │                         │
   │                         └─ optional WEBHOOK_URL
   │
   └─ Vercel ── Next.js dashboard ──► same API base URL
```

CI (GitHub Actions): Go tests, `pnpm build` for the dashboard, SDK install/import checks.

## Extensibility (product path)

| Today | Next |
|-------|------|
| Keyword / scope policies | Versioned policy packs, richer matchers |
| OpenAI Chat Completions middleware | More LLM/tool adapters + async clients |
| Global webhook | Per-org notification targets |
| Free-tier single instance | Paid hosting, SLOs, regional failover |
| Stripe stubs | Live Checkout + subscription gating ([`BILLING.md`](BILLING.md)) |

## Related

- Quickstart: [`QUICKSTART.md`](QUICKSTART.md)  
- Use cases: [`USE_CASES.md`](USE_CASES.md)  
- Status / health: [`STATUS.md`](STATUS.md)  
- Docs index: [`README.md`](README.md)
