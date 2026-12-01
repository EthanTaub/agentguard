package main

import (
	"encoding/json"
	"os"
	"path/filepath"
	"sync"
)

const auditLogPath = "data/audit_logs.json"

var (
	auditLogs []AuditLog
	auditMu   sync.Mutex
)

// loadAuditLogs reads persisted logs from disk into memory.
// Missing file is treated as an empty log list.
func loadAuditLogs() error {
	auditMu.Lock()
	defer auditMu.Unlock()

	data, err := os.ReadFile(auditLogPath)
	if err != nil {
		if os.IsNotExist(err) {
			auditLogs = []AuditLog{}
			return nil
		}
		return err
	}
	if len(data) == 0 {
		auditLogs = []AuditLog{}
		return nil
	}
	if err := json.Unmarshal(data, &auditLogs); err != nil {
		return err
	}
	if auditLogs == nil {
		auditLogs = []AuditLog{}
	}
	return nil
}

// saveAuditLogsLocked writes the in-memory log slice to disk.
// Caller must hold auditMu.
func saveAuditLogsLocked() error {
	if err := os.MkdirAll(filepath.Dir(auditLogPath), 0o755); err != nil {
		return err
	}
	data, err := json.MarshalIndent(auditLogs, "", "  ")
	if err != nil {
		return err
	}
	return os.WriteFile(auditLogPath, data, 0o644)
}

// appendAuditLog prepends an entry and persists the full list.
func appendAuditLog(entry AuditLog) error {
	auditMu.Lock()
	defer auditMu.Unlock()
	auditLogs = append([]AuditLog{entry}, auditLogs...)
	return saveAuditLogsLocked()
}

// snapshotAuditLogs returns a copy of the current logs for safe encoding.
func snapshotAuditLogs() []AuditLog {
	auditMu.Lock()
	defer auditMu.Unlock()
	out := make([]AuditLog, len(auditLogs))
	copy(out, auditLogs)
	return out
}
