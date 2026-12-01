FROM golang:alpine AS builder

WORKDIR /src

COPY go.mod ./
COPY . .

# Pure-Go SQLite (modernc.org/sqlite) + Postgres; keep CGO disabled for static binary.
RUN go mod tidy && \
    CGO_ENABLED=0 GOOS=linux go build -ldflags="-s -w" -o /out/agentguard-api .

FROM alpine:latest

RUN apk add --no-cache ca-certificates tzdata && \
    mkdir -p /app/data

WORKDIR /app

COPY --from=builder /out/agentguard-api .

# Default SQLite path is data/agentguard.db under /app when DATABASE_URL is unset.
VOLUME ["/app/data"]

EXPOSE 8080

CMD ["./agentguard-api"]
