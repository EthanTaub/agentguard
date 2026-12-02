# AgentGuard Privacy Policy

**Last updated:** March 1, 2026  
**Company:** AgentGuard, Inc. (placeholder — replace with your formed entity name)  
**Contact:** privacy@agentguard.example

This Privacy Policy explains how AgentGuard (“we,” “us”) collects, uses, and shares information when you use our website, APIs, SDKs, dashboard, and related services (the “Service”).

> **Not legal advice.** Template for an early-stage SaaS MVP. Update for your real hosting region, subprocessors, and counsel review before production.

---

## 1. Who this applies to

This policy covers visitors, account holders, and organizations that send data to AgentGuard for policy evaluation and audit logging. If you use AgentGuard on behalf of a company, that company may be the controller of Customer Content; we process it under their instructions (see our [DPA](./DPA.md) for B2B customers).

## 2. Data we collect

### 2.1 Account and contact data

- Name, email, organization name, and similar signup details  
- Billing contact and payment-related metadata from our processor (we do not store full card numbers)  
- Support messages and pilot / sales correspondence  

### 2.2 Service / product data (Customer Content)

Depending on configuration, this may include:

- **Prompts and agent inputs** submitted to `/v1/evaluate` or via the SDK  
- **Tool / action metadata** (agent IDs, tool names, evaluation status)  
- **Policies** you create or configure (rules, allow/deny lists, enforcement modes)  
- **Audit logs** of evaluations and related events shown in the dashboard  

### 2.3 Technical and usage data

- API request metadata (timestamps, endpoints, status codes, rate-limit signals)  
- Approximate IP address, user agent, and device/browser info for security and reliability  
- Dashboard analytics (if enabled) in aggregate form  

We do **not** intentionally collect special categories of data (for example, health or biometric data). Please do not send secrets or regulated data unless you have a written agreement covering that use case.

## 3. How we use data

We use information to:

- Provide, secure, and operate the Service (evaluation, logging, policy storage, auth)  
- Prevent abuse, debug incidents, and improve reliability  
- Communicate about the Service, pilots, billing, and material policy changes  
- Comply with law and enforce our Terms  

We do **not sell** personal data or Customer Content. We do **not** share Customer Content with third parties for their independent advertising.

## 4. Sharing

We may share data with:

- **Subprocessors** that host infrastructure, email, error monitoring, or payments (for example, cloud hosts and Stripe) under contracts that limit use to providing services to us  
- **Professional advisors** (legal, accounting) under confidentiality  
- **Authorities** when required by law or to protect rights, safety, and security  
- A **successor** in connection with a merger, financing, or sale, subject to this policy’s spirit  

B2B customers may receive a list of subprocessors on request; keep that list current as you productize.

## 5. Retention

| Data type | Typical retention (MVP default) |
|-----------|----------------------------------|
| Audit logs / prompts | Free: shorter window (for example, 7–14 days); Pro/Business: plan-defined (for example, 30–90 days) |
| Policies | While the account is active; deleted or returned after closure per request |
| Account / billing records | For the life of the account plus records needed for tax/legal (often 7 years where required) |
| Support tickets | Reasonable period after resolution |

You may request deletion subject to legal retention needs and technical backup cycles. Aggregated or de-identified metrics may be retained longer.

## 6. Security

We use industry-standard measures appropriate to an early MVP (TLS in transit, access controls, API keys). No method of transmission or storage is 100% secure. Report suspected vulnerabilities to **security@agentguard.example**.

## 7. International transfers

If you access the Service from outside the United States, your information may be processed in the U.S. or other regions where we or our subprocessors operate. For EEA/UK customers, we will use appropriate transfer mechanisms (for example, SCCs) as described in the DPA when that program is enabled.

## 8. Your choices and rights

Depending on where you live, you may have rights to access, correct, delete, or export personal data, or to object to certain processing. Contact **privacy@agentguard.example**. We may need to verify your request. Organization admins control Customer Content in tenant accounts.

You can stop using the Service and request account closure at any time.

## 9. Children

The Service is not directed at children under 13. Users under 18 should involve a parent/guardian for accounts and any paid contracts (see `docs/FOUNDERS.md`).

## 10. Changes

We may update this policy by posting a new version with a revised “Last updated” date. Material changes will be highlighted where practicable.

## 11. Contact

**privacy@agentguard.example**  
AgentGuard, Inc. (placeholder address)

---

**Related (non-contractual):** Terms [`TERMS.md`](TERMS.md) · DPA [`DPA.md`](DPA.md) · billing / plan notes [`../BILLING.md`](../BILLING.md) · pilot data expectations [`../PILOT.md`](../PILOT.md)
