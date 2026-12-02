# Ideal customer profile (ICP)

**Product:** AgentGuard — AI agent security middleware for OpenAI Python bots (evaluate → allow/block → audit).  
**Founder:** Ethan Taub (solo, 16). Cap sales complexity to match that reality.  
**Primary ICP:** AI / chatbot agencies that ship OpenAI-backed bots for SMB clients.

Related: [`OFFER.md`](OFFER.md) · [`PLAYBOOK.md`](PLAYBOOK.md) · [`../USE_CASES.md`](../USE_CASES.md) · [`../outreach/agencies.md`](../outreach/agencies.md)

---

## Primary ICP — AI / chatbot agencies (pursue hard)

| Attribute | Ideal |
|-----------|--------|
| **What they sell** | Custom GPT / ChatGPT / OpenAI API assistants for SMB clients (web, WhatsApp, support, FAQ, light RAG) |
| **Stack** | Python (or willing to wrap Python middleware) + `chat.completions` / OpenAI SDK |
| **Size** | ~2–25 people; founder or delivery lead still answers email |
| **Delivery model** | Fixed-scope / fixed-price bot builds; margin matters |
| **Pain** | Clients ask for “guardrails / secure / audit”; building that per project eats margin |
| **Upsell path** | Can attach “guardrails + audit log” as a line item or white-label add-on |
| **Buyer** | Agency founder, head of delivery, or AI lead — not a 6-month security committee |
| **Access** | Can put AgentGuard on **1–3 staging (or low-risk) client bots** within 2 weeks |
| **Geography** | English-speaking sales motion OK (US / UK / CA / AU / remote-friendly EU / India export shops) |

### Why agencies first (not end SMBs)

- One agency relationship → multiple client bots (2–3 bot pilot cohort).  
- They already own the OpenAI integration — drop-in middleware fits their delivery.  
- They feel the white-label gap: promise security, ship a system prompt.  
- You sell **once** and get repeated installs; end-SMB outbound is slower for a solo founder.

### Firmographic “yes” signals

- Website mentions ChatGPT / OpenAI / custom GPT / AI chatbot development.  
- Case studies of SMB support, sales, or ops bots.  
- Language like “guardrails,” “secure implementation,” “white-label,” “agency partner.”  
- Public contact (`hello@`, `partnership@`) and a human who can book a 15-min call same week.

---

## Secondary ICP — pursue only after 2–3 agency design partners

| Segment | When to talk | Notes |
|---------|--------------|--------|
| **SMB product / ops with 1–2 OpenAI bots** | Warm intro from an agency, or they find you | Same pilot offer, but you do more onboarding yourself |
| **Indie builders / freelancers shipping client bots** | They reply fast and can install same week | Good for feedback; weak for logo/case study unless client consents |
| **Internal agent builders (small teams)** | Clear Python + tool-calling pain | Longer diligence; keep as stretch, not week-1 focus |

Do **not** make secondary segments the weekly priority until primary ICP pilots are running.

---

## Disqualify list (say no fast)

Walk away or park if **any** of these dominate:

| Red flag | Why |
|----------|-----|
| Needs enterprise SSO, SCIM, custom DPA countersign **before** a staging pilot | You don’t have that product yet; burns weeks |
| Only Java / .NET / no-code builders with **no** path to call `POST /v1/evaluate` | Python SDK is the sharp wedge; pure no-code is a bad fit today |
| Wants “zero jailbreak guarantee” or full LLM firewall / GRC suite | Overclaim risk; AgentGuard is a thin evaluate + audit layer |
| Cannot give a technical contact or a staging bot within ~14 days | No access = no design partner |
| Procurement cycle > 60 days with no champion who can run a free pilot | Solo founder time sink |
| Regulated production PHI/PCI data on day one with no counsel path | Out of scope for free MVP pilot — staging / synthetic only |
| “Just send a deck / pricing PDF” with no call and no bot | Tire-kickers; insist on discovery → live demo |
| Expects 24/7 SLA, dedicated CSM, or white-glove custom engineering | You are one person in school |
| Wants you to rebuild their agent product | Not the product; middleware only |
| Under-18 contracting friction they refuse to work around (guardian / entity) | See [`../FOUNDERS.md`](../FOUNDERS.md) — fix process, don’t fake KYC |

### Soft disqualifiers (maybe later)

- Huge SI / 500+ person digital agency (unless a small pod owns the bot practice).  
- Pure prompt-engineering consultancies with no shipped runtime.  
- Companies shopping “AI security platforms” for board theater only.

---

## Design-partner filter (authority + pain + time + access)

Before offering the free 14-day pilot, score the lead **1–5** on each. Proceed only if total ≥ **14** and **access ≥ 4**.

| Dimension | 5 looks like | 1 looks like |
|-----------|--------------|--------------|
| **Authority** | Founder / delivery lead can say yes to a free pilot | “I’ll forward to someone” forever |
| **Pain** | Lost a deal or got a scary client question about bot security | Mild curiosity |
| **Time** | Can do kickoff this week + midpoint check | “Q3 maybe” |
| **Access** | Staging bot + OpenAI Python path ready | Abstract interest, no install surface |

Cap the active design-partner cohort at **2–3 agencies**. Depth beats a long CRM fantasy.

---

## One-line ICP reminder

> **Agencies that already ship OpenAI Python bots for SMBs, feel guardrail/audit pain, and can put AgentGuard on a real staging bot in two weeks — everyone else waits.**
