# syntax=docker/dockerfile:1

FROM golang:1.25-alpine AS builder

WORKDIR /src

# Reproducible, path-independent static builds (pure-Go SQLite + Postgres drivers).
ENV CGO_ENABLED=0 \
    GOOS=linux \
    GOFLAGS="-trimpath"

COPY go.mod go.sum ./
RUN go mod download

COPY . .
RUN go build -ldflags="-s -w" -o /out/agentguard-api .

FROM alpine:3.21

RUN apk add --no-cache ca-certificates tzdata wget && \
    addgroup -S agentguard && \
    adduser -S -G agentguard -H -s /sbin/nologin agentguard && \
    mkdir -p /app/data && \
    chown -R agentguard:agentguard /app

WORKDIR /app

COPY --from=builder --chown=agentguard:agentguard /out/agentguard-api .

# Default SQLite path is data/agentguard.db under /app when DATABASE_URL is unset.
VOLUME ["/app/data"]

ENV PORT=8080 \
    GIN_MODE=release

USER agentguard

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
    CMD wget -qO- "http://127.0.0.1:${PORT:-8080}/healthz" >/dev/null || exit 1

CMD ["./agentguard-api"]
