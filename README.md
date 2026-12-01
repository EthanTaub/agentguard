# AgentGuard

[![CI](https://img.shields.io/badge/CI-GitHub%20Actions-2088FF?logo=github)](.github/workflows/ci.yml)
[![Python SDK](https://img.shields.io/badge/sdk-0.2.0-blue?logo=python)](sdk/)
[![Go API](https://img.shields.io/badge/api-Go%201.22+-00ADD8?logo=go)](api/)
[![Dashboard](https://img.shields.io/badge/dashboard-Next.js-black?logo=nextdotjs)](dashboard/)
[![Live API](https://img.shields.io/badge/live-Render-46E3B7?logo=render)](https://agentguard-b449.onrender.com)

AgentGuard is a lightweight guardrail stack for AI agents: a Go evaluation API, a Python SDK that wraps OpenAI-style calls, and a Next.js dashboard for audit logs and policy visibility.

Live API: [https://agentguard-b449.onrender.com](https://agentguard-b449.onrender.com)

> **Render free-tier note:** the API may spin down after idle time. The first request after a cold start can take 30–60+ seconds.

## Product path vs MVP

| | **MVP (this repo)** | **Product path** |
|--|---------------------|------------------|
| Goal | Prove evaluate → audit log → dashboard loop | Multi-tenant guardrails as a service |
| Auth | Optional shared `AGENTGUARD_API_KEY` | Per-org keys, roles, SSO |
| Policies | Keyword / scope rules on disk | Versioned policy packs, UI editing, rollouts |
| SDK | OpenAI Chat Completions middleware | Broader LLM/tool adapters + async clients |
| Ops | Single Render free instance | SLOs, billing, regional failover |

The MVP is intentionally thin so you can install the SDK, hit `/v1/evaluate`, and see a block in logs/dashboard in under ten minutes. See [`docs/QUICKSTART.md`](docs/QUICKSTART.md).

## Architecture

```mermaid
flowchart LR
  App["Your agent / OpenAI client"]
  SDK["Python SDK\nagentguard"]
  API["Go API\n/v1/evaluate"]
  Store["Audit logs +\npolicy store"]
  Dash["Next.js dashboard"]

  App -->|"patch_openai / create"| SDK
  SDK -->|"POST evaluate"| API
  API --> Store
  Dash -->|"GET /v1/logs"| API
```

## Monorepo layout

| Path | Role |
|------|------|
| `api/` | Go Gin API (`/v1/evaluate`, `/v1/logs`) + Docker / Render deploy |
| `sdk/` | Python package `agentguard` (OpenAI middleware) — **v0.2.0** |
| `dashboard/` | Next.js UI for audit logs, policies, settings |
| `docs/` | Quickstart and status/health docs |
| `examples/` | Minimal Python + curl demos |
| `render.yaml` | Render Blueprint for the API service |
| `.github/workflows/ci.yml` | CI for Go tests, dashboard build, SDK import/tests |

## Quickstart

```bash
cd sdk && pip install -e .
export AGENTGUARD_API_URL=https://agentguard-b449.onrender.com   # optional; this is the default
python ../examples/python_basic.py
```

Full walkthrough (install → env → script → dashboard): [`docs/QUICKSTART.md`](docs/QUICKSTART.md)  
API health: [`docs/STATUS.md`](docs/STATUS.md) · curl-only demo: [`examples/curl_evaluate.sh`](examples/curl_evaluate.sh)

## Prerequisites

- **API:** Go 1.22+ (`go version`). From `api/`, run `go mod tidy` after cloning if `go.sum` is missing or stale.
- **SDK:** Python 3.9+ and pip
- **Dashboard:** Node.js 20+ and [pnpm](https://pnpm.io)

## Local run

### API

```bash
cd api
go mod tidy
go run .
```

Defaults to port `8080`. Optional env vars: `PORT`, `AGENTGUARD_API_KEY` (see [`api/README.md`](api/README.md)).

### SDK

```bash
cd sdk
pip install -e .
```

Point at a local or remote API with `AGENTGUARD_API_URL` (defaults to the live Render URL). Then use `agentguard.patch_openai()` / `evaluate` from your app.

```bash
# optional smoke check
python -c "import agentguard; print(agentguard.__all__)"
```

### Dashboard

```bash
cd dashboard
pnpm install
pnpm dev
```

Open the URL Next.js prints (usually `http://localhost:3000`). Production deploy notes: [`dashboard/DEPLOY.md`](dashboard/DEPLOY.md).

## Deploy

- **API:** Docker via Render (`render.yaml`, root dir `api`). See [`api/README.md`](api/README.md).
- **Dashboard:** Vercel with root directory `dashboard` — full steps in [`dashboard/DEPLOY.md`](dashboard/DEPLOY.md).

## Publish the Python SDK (maintainers)

From `sdk/` after bumping the version in `pyproject.toml`:

```bash
pip install build twine
python -m build
twine check dist/*
# twine upload dist/*   # when ready for PyPI
```

## CI / Makefile helpers

GitHub Actions runs Go tests, `pnpm build` for the dashboard, and a Python install + pytest-or-import check for the SDK.

If you have `make`:

```bash
make api            # go run in api/
make dashboard-dev  # pnpm install + pnpm dev
make sdk-test       # pip install -e sdk + pytest/import check
```
