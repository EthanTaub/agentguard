# AgentGuard API

Go HTTP service that evaluates agent prompts and stores audit logs.

## Requirements

- Go 1.22+
- Docker (optional, for container builds)

If you change dependencies, regenerate the lockfile from this directory:

```bash
cd api
go mod tidy
```

## Environment variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `8080` | HTTP listen port |
| `AGENTGUARD_API_KEY` | _(empty)_ | When set, `/v1/*` protected routes require `X-API-Key` or `Authorization: Bearer <key>`. When unset, auth is open (dev mode) and a warning is logged. |
| `AGENTGUARD_POLICIES_PATH` | `data/policies.json` | On-disk policy store path |
| `GIN_MODE` | _(empty)_ | Set to `release` in production (see `render.yaml`) |

## Local run

```bash
cd api
go mod tidy
go run .
```

API listens on `http://localhost:8080` (or `$PORT`).

Smoke checks:

```bash
curl http://localhost:8080/
curl -X POST http://localhost:8080/v1/evaluate \
  -H 'Content-Type: application/json' \
  -d '{"prompt":"hello","agent_id":"agt_local"}'
curl http://localhost:8080/v1/logs
```

## Docker

Build and run from the `api/` directory (matches Render's `rootDir: api`):

```bash
cd api
docker build -t agentguard-api .
docker run --rm -p 8080:8080 \
  -e PORT=8080 \
  -e AGENTGUARD_API_KEY=dev-secret \
  agentguard-api
```

The Dockerfile runs `go mod tidy` during the build, so a missing local `go.sum` will still build in CI/containers once modules resolve.

## Deploy

Production is defined in the repo root `render.yaml` (Docker runtime, free plan). Live URL:

`https://agentguard-b449.onrender.com`
