-- AgentGuard initial schema (SQLite + Postgres compatible).
-- Applied on startup via embedded migrate runner in db.go.

CREATE TABLE IF NOT EXISTS schema_migrations (
    version TEXT PRIMARY KEY,
    applied_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id TEXT PRIMARY KEY,
    timestamp TEXT NOT NULL,
    agent_id TEXT NOT NULL,
    tool_name TEXT NOT NULL,
    prompt TEXT NOT NULL,
    status TEXT NOT NULL,
    org_id TEXT,
    matched_policies TEXT
);

CREATE TABLE IF NOT EXISTS policies (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    scope TEXT NOT NULL,
    mode TEXT NOT NULL,
    keywords TEXT NOT NULL,
    patterns TEXT,
    severity TEXT,
    priority INTEGER DEFAULT 0,
    org_id TEXT
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_timestamp ON audit_logs (timestamp);
CREATE INDEX IF NOT EXISTS idx_policies_name ON policies (name);
