package main

// Organization is a tenant that owns API keys, policies, and audit logs.
type Organization struct {
	ID        string `json:"id"`
	Name      string `json:"name"`
	CreatedAt string `json:"created_at"`
}

const defaultOrgID = "default"

// policyVisibleToOrg reports whether a policy belongs to the authenticated org.
// Empty OrgID on a policy is treated as legacy/global and visible only to
// the default org (or when auth is open and orgID is empty).
func policyVisibleToOrg(policyOrgID, orgID string) bool {
	if orgID == "" {
		return true
	}
	if policyOrgID == orgID {
		return true
	}
	if policyOrgID == "" && orgID == defaultOrgID {
		return true
	}
	return false
}

// logVisibleToOrg filters audit rows for an org. Legacy rows with empty org_id
// are included for the default org.
func logVisibleToOrg(logOrgID, orgID string) bool {
	return policyVisibleToOrg(logOrgID, orgID)
}
