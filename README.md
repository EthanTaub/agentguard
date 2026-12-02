# AgentGuard

[![CI](https://img.shields.io/badge/CI-GitHub%20Actions-2088FF?logo=github)](.github/workflows/ci.yml)
[![Python SDK](https://img.shields.io/badge/sdk-0.2.0-blue?logo=python)](sdk/)
[![Go API](https://img.shields.io/badge/api-Go%201.22+-00ADD8?logo=go)](api/)
[![Dashboard](https://img.shields.io/badge/dashboard-Next.js-black?logo=nextdotjs)](dashboard/)
[![Live API](https://img.shields.io/badge/live-Render-46E3B7?logo=render)](https://agentguard-b449.onrender.com)

**Policy evaluation and audit trails for AI agents — before the model call goes out.**

Agents call tools and models with almost no runtime oversight. One jailbreak-style prompt, a leaked API key in chat, or an out-of-scope tool request can turn a helpful assistant into a liability. AgentGuard is the thin layer you put in front of OpenAI-style completions: evaluate → allow or block → log it so reviewers can see what happened.

| | |
|--|--|
| **Live API** | [https://agentguard-b449.onrender.com](https://agentguard-b449.onrender.com) |
| **Time to first block** | Under 10 minutes — [`docs/QUICKSTART.md`](docs/QUICKSTART.md) |
| **Stack** | Go evaluate API · Python SDK · Next.js console |

> **Render free-tier:** the API may sleep after idle. The first request after a cold start can take 30–60+ seconds — retry `/healthz` once before assuming an outage.

---

## Why it exists

Most “AI security” is a slide deck or a filter bolted on after something goes wrong. Builders shipping chatbots and internal agents need something installable today:

1. **Stop** risky prompts before they reach the model  
2. **Keep** a durable trail of allow / deny decisions  
3. **Show** reviewers a console — not a raw log dump  

AgentGuard is that loop, intentionally thin so you can prove it on staging before you talk about SSO and signed DPAs.

---

## How it works

```mermaid
flowchart LR
  App["Your agent / OpenAI client"]
  SDK["Python SDK\nagentguard"]
  API["Go API\n/v1/evaluate"]
  Store["Audit logs +\npolicy store"]
  Dash["Next.js console"]

  App -->|"patch_openai / create"| SDK
  SDK -->|"POST evaluate"| API
  API --> Store
  Dash -->|"GET /v1/logs"| API
```

| Piece | What you get |
|-------|----------------|
| **Evaluate API** | `POST /v1/evaluate` checks prompts against policies; every decision can land in audit logs |
| **Python SDK** | `evaluate()`, `create()`, or `patch_openai()` — blocked calls raise `AgentGuardSecurityError` |
| **Console** | Audit log, policies, settings, and [pricing](dashboard/app/pricing/page.tsx) in `dashboard/` |

Deeper design notes: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)

---

## 60-second demo

```bash
# No pip required — day-0 pilot path
python examples/pilot_quickstart.py
```

Benign prompt passes. Jailbreak-style prompt blocks. Confirm with:

```bash
curl https://agentguard-b449.onrender.com/v1/logs
```

Partner handoff (email → first blocked log): [`docs/gtm/ONBOARDING_CHECKLIST.md`](docs/gtm/ONBOARDING_CHECKLIST.md) · multi-case demo: [`examples/demo_evaluate.py`](examples/demo_evaluate.py)  
Full walkthrough (SDK → curl → local API → dashboard): [`docs/QUICKSTART.md`](docs/QUICKSTART.md)

---

## Who it’s for

| Audience | Fit |
|----------|-----|
| **AI / chatbot agencies** | Drop-in middleware + client-facing audit trail on OpenAI builds |
| **SMB product teams** | Runtime guardrails without standing up a full security platform |
| **Internal agent builders** | Staging enforcement + a paper trail before production |

Narratives and pilot angles: [`docs/USE_CASES.md`](docs/USE_CASES.md) · offer template: [`docs/PILOT.md`](docs/PILOT.md)

---

## Monorepo

| Path | Role |
|------|------|
| [`api/`](api/) | Go Gin service — evaluate, logs, policies, org API keys |
| [`sdk/`](sdk/) | Python package `agentguard` v0.2.0 — OpenAI Chat Completions middleware |
| [`dashboard/`](dashboard/) | Next.js console — overview, audit log, policies, settings, pricing |
| [`docs/`](docs/) | Product docs, legal, pilot, billing — [index](docs/README.md) |
| [`examples/`](examples/) | Minimal Python + curl demos |
| `render.yaml` | Render Blueprint for the API |
| `docker-compose.yml` | Local API (+ optional Postgres) |
| `.github/workflows/ci.yml` | Go tests, dashboard build, SDK checks |

---

## Local development

**Prerequisites:** Go 1.22+ · Python 3.9+ · Node.js 20+ · [pnpm](https://pnpm.io)

### API

```bash
cd api
go mod tidy
go run .
# http://localhost:8080 — SQLite by default
```

Or Compose from the repo root (`cp .env.example .env`):

```bash
docker compose up --build
# Postgres: set DATABASE_URL in .env, then docker compose --profile postgres up --build
```

Env examples: [`.env.example`](.env.example), [`api/.env.example`](api/.env.example). Ops: [`api/README.md`](api/README.md).

### SDK

```bash
cd sdk
pip install -e .
export AGENTGUARD_API_URL=http://localhost:8080   # or leave unset for the live Render URL
```

### Dashboard

```bash
cd dashboard
pnpm install
pnpm dev
```

Open the URL Next.js prints (usually `http://localhost:3000`). Deploy notes: [`dashboard/DEPLOY.md`](dashboard/DEPLOY.md).

**Makefile helpers** (if you have `make`):

```bash
make api            # go run in api/
make dashboard-dev  # pnpm install + pnpm dev
make sdk-test       # pip install -e sdk + pytest/import check
```

---

## MVP today vs product path

| | **MVP (this repo)** | **Product path** |
|--|---------------------|------------------|
| Goal | Prove evaluate → audit → console | Multi-tenant guardrails as a service |
| Auth | Shared key and/or per-org hashed API keys | Roles, SSO |
| Policies | Keyword / scope rules in the DB | Versioned packs, UI editing, staged rollouts |
| SDK | OpenAI Chat Completions middleware | Broader LLM / tool adapters |
| Ops | Single Render instance (cold starts OK) | Paid hosting, SLOs, billing |

Honest about the thin cut so demos stay honest. Roadmap pressure comes from real pilots, not feature theater.

---

## Pricing & pilots

Marketing tiers live on the console **Pricing** page (`dashboard/` → `/pricing`):

| Tier | Intent |
|------|--------|
| **Free** | Community / staging smoke tests |
| **Pro** | Dedicated keys, longer retention — Stripe Checkout when wired ([`docs/BILLING.md`](docs/BILLING.md)) |
| **Business** | Custom / procurement — start from [`docs/PILOT.md`](docs/PILOT.md) |

---

## Legal & trust

| Doc | Purpose |
|-----|---------|
| [`docs/legal/TERMS.md`](docs/legal/TERMS.md) | Terms of Service |
| [`docs/legal/PRIVACY.md`](docs/legal/PRIVACY.md) | Privacy Policy |
| [`docs/legal/DPA.md`](docs/legal/DPA.md) | B2B data processing addendum template |
| [`docs/FOUNDERS.md`](docs/FOUNDERS.md) | Entity / under-18 founder checklist |

Templates, not counsel. Review before production customers.

---

## Deploy

- **API** — Docker on Render (`render.yaml`, root `api/`). See [`api/README.md`](api/README.md).
- **Dashboard** — Vercel, root directory `dashboard`. See [`dashboard/DEPLOY.md`](dashboard/DEPLOY.md).

Health checks: [`docs/STATUS.md`](docs/STATUS.md)

---

## Docs map

| Doc | Start here if… |
|-----|----------------|
| [`docs/QUICKSTART.md`](docs/QUICKSTART.md) | You want a blocked event in under 10 minutes |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | You need the system design |
| [`docs/USE_CASES.md`](docs/USE_CASES.md) | You’re pitching agencies or SMBs |
| [`docs/landing.md`](docs/landing.md) | You’re drafting a marketing site |
| [`docs/README.md`](docs/README.md) | You want the full documentation index |

Outreach lists and grant packets live under [`docs/outreach/`](docs/outreach/) and [`docs/grants/`](docs/grants/) — operational, not required for the product story.

---

## Maintainers

Publish the Python SDK from `sdk/` after bumping `pyproject.toml`:

```bash
pip install build twine
python -m build
twine check dist/*
# twine upload dist/*   # when ready for PyPI
```
