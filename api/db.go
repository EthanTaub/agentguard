package main

import (
	"context"
	"database/sql"
	"embed"
	"fmt"
	"log"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"time"

	_ "github.com/jackc/pgx/v5/stdlib"
	_ "modernc.org/sqlite"
)

//go:embed migrations/*.sql
var migrationFS embed.FS

const (
	defaultSQLitePath = "data/agentguard.db"
	dbPingTimeout     = 3 * time.Second
)

// DB is the process-wide SQL connection pool.
var DB *sql.DB

// dbDriver is "postgres" or "sqlite".
var dbDriver string

// openDB opens Postgres when DATABASE_URL is set, otherwise SQLite at
// AGENTGUARD_DB_PATH or data/agentguard.db.
func openDB() (*sql.DB, string, error) {
	if url := strings.TrimSpace(os.Getenv("DATABASE_URL")); url != "" {
		db, err := sql.Open("pgx", url)
		if err != nil {
			return nil, "", fmt.Errorf("open postgres: %w", err)
		}
		db.SetMaxOpenConns(10)
		db.SetMaxIdleConns(5)
		db.SetConnMaxLifetime(30 * time.Minute)
		if err := pingDB(db); err != nil {
			_ = db.Close()
			return nil, "", fmt.Errorf("ping postgres: %w", err)
		}
		return db, "postgres", nil
	}

	path := strings.TrimSpace(os.Getenv("AGENTGUARD_DB_PATH"))
	if path == "" {
		path = defaultSQLitePath
	}
	if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
		return nil, "", fmt.Errorf("create sqlite dir: %w", err)
	}

	dsn := "file:" + filepath.ToSlash(path) + "?_pragma=busy_timeout(5000)&_pragma=foreign_keys(1)"
	db, err := sql.Open("sqlite", dsn)
	if err != nil {
		return nil, "", fmt.Errorf("open sqlite: %w", err)
	}
	db.SetMaxOpenConns(1)
	db.SetMaxIdleConns(1)
	db.SetConnMaxLifetime(0)
	if err := pingDB(db); err != nil {
		_ = db.Close()
		return nil, "", fmt.Errorf("ping sqlite: %w", err)
	}
	return db, "sqlite", nil
}

func pingDB(db *sql.DB) error {
	ctx, cancel := context.WithTimeout(context.Background(), dbPingTimeout)
	defer cancel()
	return db.PingContext(ctx)
}

// initDB opens the database, runs migrations, and assigns the global DB.
func initDB() error {
	db, driver, err := openDB()
	if err != nil {
		return err
	}
	DB = db
	dbDriver = driver
	log.Printf("database driver=%s", driver)
	if err := applyMigrations(db, driver); err != nil {
		return fmt.Errorf("migrations: %w", err)
	}
	return nil
}

// closeDB closes the global pool if open.
func closeDB() {
	if DB != nil {
		_ = DB.Close()
		DB = nil
	}
}

// dbReady reports whether the database accepts connections.
func dbReady() error {
	if DB == nil {
		return fmt.Errorf("database not initialized")
	}
	return pingDB(DB)
}

// q rewrites ? placeholders to $1,$2,... for Postgres.
func q(query string) string {
	if dbDriver != "postgres" {
		return query
	}
	var b strings.Builder
	n := 0
	for i := 0; i < len(query); i++ {
		if query[i] == '?' {
			n++
			b.WriteByte('$')
			b.WriteString(fmt.Sprintf("%d", n))
			continue
		}
		b.WriteByte(query[i])
	}
	return b.String()
}

func applyMigrations(db *sql.DB, driver string) error {
	// Ensure bookkeeping table exists before scanning files.
	if _, err := db.Exec(`
CREATE TABLE IF NOT EXISTS schema_migrations (
    version TEXT PRIMARY KEY,
    applied_at TEXT NOT NULL
)`); err != nil {
		return fmt.Errorf("ensure schema_migrations: %w", err)
	}

	entries, err := migrationFS.ReadDir("migrations")
	if err != nil {
		return fmt.Errorf("read migrations: %w", err)
	}
	var names []string
	for _, e := range entries {
		if e.IsDir() || !strings.HasSuffix(e.Name(), ".sql") {
			continue
		}
		names = append(names, e.Name())
	}
	sort.Strings(names)

	checkSQL := `SELECT 1 FROM schema_migrations WHERE version = ?`
	insertSQL := `INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?)`
	if driver == "postgres" {
		checkSQL = `SELECT 1 FROM schema_migrations WHERE version = $1`
		insertSQL = `INSERT INTO schema_migrations (version, applied_at) VALUES ($1, $2)`
	}

	for _, name := range names {
		version := strings.TrimSuffix(name, ".sql")
		var exists int
		err := db.QueryRow(checkSQL, version).Scan(&exists)
		if err == nil {
			continue
		}
		if err != sql.ErrNoRows {
			return fmt.Errorf("check migration %s: %w", version, err)
		}

		body, err := migrationFS.ReadFile("migrations/" + name)
		if err != nil {
			return fmt.Errorf("read migration %s: %w", name, err)
		}
		sqlText := strings.TrimSpace(string(body))
		if sqlText == "" {
			continue
		}

		tx, err := db.Begin()
		if err != nil {
			return fmt.Errorf("begin migration %s: %w", version, err)
		}
		if _, err := tx.Exec(sqlText); err != nil {
			_ = tx.Rollback()
			return fmt.Errorf("apply migration %s: %w", version, err)
		}
		appliedAt := time.Now().UTC().Format(time.RFC3339Nano)
		if _, err := tx.Exec(insertSQL, version, appliedAt); err != nil {
			_ = tx.Rollback()
			return fmt.Errorf("record migration %s: %w", version, err)
		}
		if err := tx.Commit(); err != nil {
			return fmt.Errorf("commit migration %s: %w", version, err)
		}
		log.Printf("applied migration %s", version)
	}
	return nil
}
