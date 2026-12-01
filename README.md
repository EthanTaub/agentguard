# AgentGuard

AgentGuard is a lightweight guardrail stack for AI agents: a Go evaluation API, a Python SDK that wraps OpenAI-style calls, and a Next.js dashboard for audit logs and policy visibility.

Live API: [https://agentguard-b449.onrender.com](https://agentguard-b449.onrender.com)

> **Render free-tier note:** the API may spin down after idle time. The first request after a cold start can take 30–60+ seconds.

## Monorepo layout

| Path | Role |
|------|------|
| `api/` | Go Gin API (`/v1/evaluate`, `/v1/logs`) + Docker / Render deploy |
| `sdk/` | Python package `agentguard` (OpenAI middleware) |
| `dashboard/` | Next.js UI for audit logs, policies, settings |
| `render.yaml` | Render Blueprint for the API service |
| `.github/workflows/ci.yml` | CI for Go tests, dashboard build, SDK import/tests |

## Prerequisites

- **API:** Go 1.22+ (`go version`). From `api/`, run `go mod tidy` after cloning if `go.sum` is missing or stale.
- **SDK:** Python 3.10+ and pip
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

## CI / Makefile helpers

GitHub Actions runs Go tests, `pnpm build` for the dashboard, and a Python install + pytest-or-import check for the SDK.

If you have `make`:

```bash
make api            # go run in api/
make dashboard-dev  # pnpm install + pnpm dev
make sdk-test       # pip install -e sdk + pytest/import check
```
