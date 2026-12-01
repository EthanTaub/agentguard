FROM golang:alpine AS builder

WORKDIR /src

COPY go.mod ./
COPY . .

RUN go mod tidy && \
    CGO_ENABLED=0 GOOS=linux go build -ldflags="-s -w" -o /out/agentguard-api .

FROM alpine:latest

RUN apk add --no-cache ca-certificates

WORKDIR /app

COPY --from=builder /out/agentguard-api .

EXPOSE 8080

CMD ["./agentguard-api"]
