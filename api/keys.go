package main

import (
	"context"
	"crypto/rand"
	"database/sql"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
)

const (
	apiKeysPathEnv     = "AGENTGUARD_API_KEYS_PATH"
	defaultAPIKeysPath = "data/api_keys.json"
	adminTokenEnv      = "AGENTGUARD_ADMIN_TOKEN"
	adminTokenHeader   = "X-Admin-Token"
	apiKeyPrefix       = "ag_"
	bcryptCost         = bcrypt.DefaultCost
	keyQueryTimeout    = 5 * time.Second
)

// APIKeyRecord is a persisted API key. Plaintext is never stored; KeyHash is bcrypt.
// Prefix is a non-secret hint for dashboards. This shape is the DB/file migration boundary.
type APIKeyRecord struct {
	ID        string `json:"id"`
	OrgID     string `json:"org_id"`
	Name      string `json:"name"`
	Prefix    string `json:"prefix"`
	KeyHash   string `json:"key_hash"`
	CreatedAt string `json:"created_at"`
	Revoked   bool   `json:"revoked,omitempty"`
}

// KeyStore is used by auth. Implementations: DB (preferred) or file-backed JSON.
type KeyStore interface {
	CountActive() int
	Lookup(plaintext string) (APIKeyRecord, bool)
	Create(orgID, orgName, keyName string) (APIKeyRecord, string, error)
	ListOrgs() []Organization
}

var keyStore KeyStore

func initCredentialStore() error {
	if DB != nil {
		ks := &dbKeyStore{}
		keyStore = ks
		log.Printf("credential store backend=db keys=%d orgs=%d", ks.CountActive(), len(ks.ListOrgs()))
		return nil
	}

	path := strings.TrimSpace(os.Getenv(apiKeysPathEnv))
	if path == "" {
		path = defaultAPIKeysPath
	}
	cs := &fileKeyStore{path: path}
	if err := cs.load(); err != nil {
		return err
	}
	keyStore = cs
	log.Printf("credential store backend=file path=%s keys=%d orgs=%d", path, cs.CountActive(), len(cs.data.Organizations))
	return nil
}

// --- DB-backed store ---------------------------------------------------------

type dbKeyStore struct{}

func (s *dbKeyStore) CountActive() int {
	if DB == nil {
		return 0
	}
	ctx, cancel := context.WithTimeout(context.Background(), keyQueryTimeout)
	defer cancel()
	var n int
	err := DB.QueryRowContext(ctx, q(`SELECT COUNT(*) FROM api_keys WHERE revoked = 0`)).Scan(&n)
	if err != nil {
		return 0
	}
	return n
}

func (s *dbKeyStore) ListOrgs() []Organization {
	if DB == nil {
		return nil
	}
	ctx, cancel := context.WithTimeout(context.Background(), keyQueryTimeout)
	defer cancel()
	rows, err := DB.QueryContext(ctx, q(`SELECT id, name, created_at FROM organizations ORDER BY created_at`))
	if err != nil {
		return nil
	}
	defer rows.Close()
	out := make([]Organization, 0)
	for rows.Next() {
		var o Organization
		if err := rows.Scan(&o.ID, &o.Name, &o.CreatedAt); err != nil {
			return out
		}
		out = append(out, o)
	}
	return out
}

func (s *dbKeyStore) Lookup(plaintext string) (APIKeyRecord, bool) {
	plaintext = strings.TrimSpace(plaintext)
	if plaintext == "" || DB == nil {
		return APIKeyRecord{}, false
	}
	ctx, cancel := context.WithTimeout(context.Background(), keyQueryTimeout)
	defer cancel()

	rows, err := DB.QueryContext(ctx, q(`
SELECT id, org_id, name, prefix, key_hash, created_at, revoked
FROM api_keys WHERE revoked = 0`))
	if err != nil {
		return APIKeyRecord{}, false
	}
	defer rows.Close()

	for rows.Next() {
		var rec APIKeyRecord
		var revoked int
		if err := rows.Scan(&rec.ID, &rec.OrgID, &rec.Name, &rec.Prefix, &rec.KeyHash, &rec.CreatedAt, &revoked); err != nil {
			return APIKeyRecord{}, false
		}
		rec.Revoked = revoked != 0
		if bcrypt.CompareHashAndPassword([]byte(rec.KeyHash), []byte(plaintext)) == nil {
			return rec, true
		}
	}
	return APIKeyRecord{}, false
}

func (s *dbKeyStore) Create(orgID, orgName, keyName string) (APIKeyRecord, string, error) {
	if DB == nil {
		return APIKeyRecord{}, "", fmt.Errorf("database not initialized")
	}
	keyName = strings.TrimSpace(keyName)
	if keyName == "" {
		keyName = "default"
	}

	plaintext, err := generateAPIKey()
	if err != nil {
		return APIKeyRecord{}, "", err
	}
	hash, err := bcrypt.GenerateFromPassword([]byte(plaintext), bcryptCost)
	if err != nil {
		return APIKeyRecord{}, "", fmt.Errorf("hash api key: %w", err)
	}

	ctx, cancel := context.WithTimeout(context.Background(), keyQueryTimeout)
	defer cancel()

	tx, err := DB.BeginTx(ctx, nil)
	if err != nil {
		return APIKeyRecord{}, "", err
	}
	defer func() { _ = tx.Rollback() }()

	org, err := ensureOrgTx(ctx, tx, orgID, orgName)
	if err != nil {
		return APIKeyRecord{}, "", err
	}

	rec := APIKeyRecord{
		ID:        fmt.Sprintf("key_%d", time.Now().UnixNano()),
		OrgID:     org.ID,
		Name:      keyName,
		Prefix:    plaintextPrefix(plaintext),
		KeyHash:   string(hash),
		CreatedAt: time.Now().UTC().Format(time.RFC3339),
	}
	_, err = tx.ExecContext(ctx, q(`
INSERT INTO api_keys (id, org_id, name, prefix, key_hash, created_at, revoked)
VALUES (?, ?, ?, ?, ?, ?, 0)`),
		rec.ID, rec.OrgID, rec.Name, rec.Prefix, rec.KeyHash, rec.CreatedAt,
	)
	if err != nil {
		return APIKeyRecord{}, "", fmt.Errorf("insert api key: %w", err)
	}
	if err := tx.Commit(); err != nil {
		return APIKeyRecord{}, "", err
	}
	return rec, plaintext, nil
}

func ensureOrgTx(ctx context.Context, tx *sql.Tx, orgID, orgName string) (Organization, error) {
	orgID = strings.TrimSpace(orgID)
	orgName = strings.TrimSpace(orgName)
	if orgID == "" {
		orgID = fmt.Sprintf("org_%d", time.Now().UnixNano())
	}
	if orgName == "" {
		orgName = orgID
	}

	var existing Organization
	err := tx.QueryRowContext(ctx, q(`SELECT id, name, created_at FROM organizations WHERE id = ?`), orgID).
		Scan(&existing.ID, &existing.Name, &existing.CreatedAt)
	if err == nil {
		return existing, nil
	}
	if err != sql.ErrNoRows {
		return Organization{}, err
	}

	org := Organization{
		ID:        orgID,
		Name:      orgName,
		CreatedAt: time.Now().UTC().Format(time.RFC3339),
	}
	_, err = tx.ExecContext(ctx, q(`
INSERT INTO organizations (id, name, created_at) VALUES (?, ?, ?)`),
		org.ID, org.Name, org.CreatedAt,
	)
	if err != nil {
		return Organization{}, fmt.Errorf("insert organization: %w", err)
	}
	return org, nil
}

// --- File-backed store (fallback when DB is unavailable) ----------------------

type credentialFile struct {
	Organizations []Organization `json:"organizations"`
	APIKeys       []APIKeyRecord `json:"api_keys"`
}

type fileKeyStore struct {
	mu   sync.RWMutex
	path string
	data credentialFile
}

func (s *fileKeyStore) load() error {
	s.mu.Lock()
	defer s.mu.Unlock()

	if err := os.MkdirAll(filepath.Dir(s.path), 0o755); err != nil {
		return fmt.Errorf("create api keys dir: %w", err)
	}

	data, err := os.ReadFile(s.path)
	if err != nil {
		if os.IsNotExist(err) {
			s.data = credentialFile{
				Organizations: []Organization{},
				APIKeys:       []APIKeyRecord{},
			}
			return s.persistLocked()
		}
		return err
	}
	if len(data) == 0 {
		s.data = credentialFile{
			Organizations: []Organization{},
			APIKeys:       []APIKeyRecord{},
		}
		return nil
	}
	if err := json.Unmarshal(data, &s.data); err != nil {
		return fmt.Errorf("parse api keys: %w", err)
	}
	if s.data.Organizations == nil {
		s.data.Organizations = []Organization{}
	}
	if s.data.APIKeys == nil {
		s.data.APIKeys = []APIKeyRecord{}
	}
	return nil
}

func (s *fileKeyStore) persistLocked() error {
	data, err := json.MarshalIndent(s.data, "", "  ")
	if err != nil {
		return err
	}
	tmp := s.path + ".tmp"
	if err := os.WriteFile(tmp, data, 0o600); err != nil {
		return err
	}
	return os.Rename(tmp, s.path)
}

func (s *fileKeyStore) CountActive() int {
	s.mu.RLock()
	defer s.mu.RUnlock()
	n := 0
	for _, k := range s.data.APIKeys {
		if !k.Revoked {
			n++
		}
	}
	return n
}

func (s *fileKeyStore) ListOrgs() []Organization {
	s.mu.RLock()
	defer s.mu.RUnlock()
	out := make([]Organization, len(s.data.Organizations))
	copy(out, s.data.Organizations)
	return out
}

func (s *fileKeyStore) Lookup(plaintext string) (APIKeyRecord, bool) {
	plaintext = strings.TrimSpace(plaintext)
	if plaintext == "" {
		return APIKeyRecord{}, false
	}
	s.mu.RLock()
	defer s.mu.RUnlock()
	for _, k := range s.data.APIKeys {
		if k.Revoked {
			continue
		}
		if bcrypt.CompareHashAndPassword([]byte(k.KeyHash), []byte(plaintext)) == nil {
			return k, true
		}
	}
	return APIKeyRecord{}, false
}

func (s *fileKeyStore) Create(orgID, orgName, keyName string) (APIKeyRecord, string, error) {
	keyName = strings.TrimSpace(keyName)
	if keyName == "" {
		keyName = "default"
	}
	plaintext, err := generateAPIKey()
	if err != nil {
		return APIKeyRecord{}, "", err
	}
	hash, err := bcrypt.GenerateFromPassword([]byte(plaintext), bcryptCost)
	if err != nil {
		return APIKeyRecord{}, "", fmt.Errorf("hash api key: %w", err)
	}

	s.mu.Lock()
	defer s.mu.Unlock()

	org, err := s.ensureOrgLocked(orgID, orgName)
	if err != nil {
		return APIKeyRecord{}, "", err
	}

	rec := APIKeyRecord{
		ID:        fmt.Sprintf("key_%d", time.Now().UnixNano()),
		OrgID:     org.ID,
		Name:      keyName,
		Prefix:    plaintextPrefix(plaintext),
		KeyHash:   string(hash),
		CreatedAt: time.Now().UTC().Format(time.RFC3339),
	}
	s.data.APIKeys = append(s.data.APIKeys, rec)
	if err := s.persistLocked(); err != nil {
		s.data.APIKeys = s.data.APIKeys[:len(s.data.APIKeys)-1]
		return APIKeyRecord{}, "", err
	}
	return rec, plaintext, nil
}

func (s *fileKeyStore) ensureOrgLocked(orgID, orgName string) (Organization, error) {
	orgID = strings.TrimSpace(orgID)
	orgName = strings.TrimSpace(orgName)
	if orgID == "" {
		orgID = fmt.Sprintf("org_%d", time.Now().UnixNano())
	}
	if orgName == "" {
		orgName = orgID
	}
	for _, o := range s.data.Organizations {
		if o.ID == orgID {
			return o, nil
		}
	}
	org := Organization{
		ID:        orgID,
		Name:      orgName,
		CreatedAt: time.Now().UTC().Format(time.RFC3339),
	}
	s.data.Organizations = append(s.data.Organizations, org)
	if err := s.persistLocked(); err != nil {
		s.data.Organizations = s.data.Organizations[:len(s.data.Organizations)-1]
		return Organization{}, err
	}
	return org, nil
}

func generateAPIKey() (string, error) {
	var b [24]byte
	if _, err := rand.Read(b[:]); err != nil {
		return "", err
	}
	return apiKeyPrefix + hex.EncodeToString(b[:]), nil
}

func plaintextPrefix(key string) string {
	if len(key) <= 10 {
		return key
	}
	return key[:10]
}

type createAPIKeyRequest struct {
	OrgID   string `json:"org_id"`
	OrgName string `json:"org_name"`
	Name    string `json:"name"`
}

// AdminCreateAPIKey handles POST /v1/admin/api-keys.
// Protected by AGENTGUARD_ADMIN_TOKEN via X-Admin-Token or Authorization: Bearer.
func AdminCreateAPIKey(c *gin.Context) {
	expected := strings.TrimSpace(os.Getenv(adminTokenEnv))
	if expected == "" {
		c.JSON(http.StatusServiceUnavailable, gin.H{"error": "admin token not configured"})
		return
	}
	provided := strings.TrimSpace(c.GetHeader(adminTokenHeader))
	if provided == "" {
		auth := strings.TrimSpace(c.GetHeader("Authorization"))
		if strings.HasPrefix(strings.ToLower(auth), "bearer ") {
			provided = strings.TrimSpace(auth[7:])
		}
	}
	if provided == "" || provided != expected {
		c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "unauthorized"})
		return
	}

	var req createAPIKeyRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid JSON body"})
		return
	}

	rec, plaintext, err := keyStore.Create(req.OrgID, req.OrgName, req.Name)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"id":         rec.ID,
		"org_id":     rec.OrgID,
		"name":       rec.Name,
		"prefix":     rec.Prefix,
		"api_key":    plaintext,
		"created_at": rec.CreatedAt,
		"note":       "Store api_key now; it is not retrievable again.",
	})
}
