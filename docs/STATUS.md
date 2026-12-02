# AgentGuard status / health checks

Use these endpoints to verify the evaluation API is up before running the SDK or dashboard.

## Endpoints

| Path | Method | Auth | Expected body |
|------|--------|------|---------------|
| `/healthz` | `GET` | none | `{"status":"ok"}` |
| `/readyz` | `GET` | none | `{"status":"ok"}` |
| `/` | `GET` | none | plain text `AgentGuard API` |

Protected routes (`/v1/evaluate`, `/v1/logs`, …) require `X-API-Key` only when the server was started with `AGENTGUARD_API_KEY` set.

## Quick checks

**Live (Render)**

```bash
curl -sS https://agentguard-b449.onrender.com/healthz
# {"status":"ok"}
```

**Local**

```bash
curl -sS http://localhost:8080/healthz
```

**PowerShell**

```powershell
Invoke-RestMethod https://agentguard-b449.onrender.com/healthz
```

## Interpreting results

| Result | Meaning |
|--------|---------|
| `{"status":"ok"}` with HTTP 200 | Process is accepting traffic |
| Connection timeout / DNS failure | Service down, wrong URL, or Render cold start still spinning up |
| HTTP 5xx | Process up but unhealthy — check API logs |

> On Render free tier, the first request after idle can take 30–60+ seconds. Retry `/healthz` once before assuming an outage.

## Related

- Quickstart: [`QUICKSTART.md`](QUICKSTART.md)
- Architecture: [`ARCHITECTURE.md`](ARCHITECTURE.md)
- Docs index: [`README.md`](README.md)
- API runbook: [`../api/README.md`](../api/README.md)
