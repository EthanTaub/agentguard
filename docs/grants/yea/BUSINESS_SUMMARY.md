# AgentGuard — YEA Microgrant Business Summary

**Applicant:** Ethan Taub (age 16), United States  
**Product:** AgentGuard — AI agent cybersecurity (Python SDK + Go API + Next.js dashboard)  
**Stage:** Early-stage productized MVP; seeking first design partners / paid pilots  
**Ask:** Up to **$5,000** (no equity)  
**Links:** [Live API](https://agentguard-b449.onrender.com) · [GitHub](https://github.com/EthanTaub/agentguard)

---

## What the business is

AgentGuard is a lightweight **guardrail stack for AI agents**. Teams that ship agents (chatbots, tool-using copilots, internal automations) need a way to **evaluate risky prompts and tool calls**, **enforce simple policies**, and **keep an audit trail** of what agents tried to do.

The product today is a working monorepo MVP:

| Layer | Role |
|-------|------|
| **Go API** | `POST /v1/evaluate`, audit logs, policies, org API keys; Postgres when `DATABASE_URL` is set |
| **Python SDK (`agentguard` v0.2.0)** | OpenAI-style middleware (`patch_openai` / `evaluate`) so apps can integrate in minutes |
| **Next.js dashboard** | Audit log UI, policies, settings, Free / Pro / Business pricing surface |
| **Ops** | Live API on Render; CI (Go tests, dashboard build, SDK checks); Docker / `render.yaml` |

**Business model (intended):** B2B SaaS — Free for experiments; **Pro ~$49/mo** for keys + retention; **Business** custom after a successful pilot (SSO/DPA on the roadmap). Stripe Checkout is designed but **not live-charged yet** (entity/guardian KYC first). Pilot offer template lives in `docs/PILOT.md`.

---

## Problem

AI agents can exfiltrate secrets, follow jailbreak-style instructions, or call dangerous tools. Most teams either:

1. Rely on ad-hoc prompt rules with **no shared audit log**, or  
2. Wait for heavy enterprise GRC tooling that is **slow to adopt** for early agent products.

Builders need something they can install in under ten minutes: evaluate → block/flag → see it in a dashboard.

---

## Market (honest framing)

- **Beachhead:** indie hackers, student/startup builders, and small product teams shipping OpenAI-style agents who need policy + audit without a six-month security project.  
- **Expansion:** security-conscious startups and mid-market teams running internal agents who need per-org keys, retention, and a path to DPA / Business.  
- **Timing:** agent adoption is rising faster than governance tooling that is light enough for early teams. AgentGuard does **not** claim to replace full enterprise SIEM or model firewalls; it targets the **first guardrail + audit loop**.

Exact TAM figures are not invented here. The wedge is **time-to-value** and **productized MVP**, not enterprise feature parity.

---

## Traction (honest — no fake revenue)

| Signal | Status |
|--------|--------|
| Working evaluate → audit → dashboard loop | Shipped |
| Live public API | [agentguard-b449.onrender.com](https://agentguard-b449.onrender.com) (Render free tier; cold starts possible) |
| Open source monorepo | [github.com/EthanTaub/agentguard](https://github.com/EthanTaub/agentguard) |
| SDK | Python package v0.2.0 (installable from repo; PyPI publish path documented) |
| Productization docs | Quickstart, pilot one-pager, Terms/Privacy/DPA drafts, billing stub, founders/guardian checklist |
| Paying customers / MRR | **None yet** |
| Closed pilots | **None yet** — actively preparing outreach with `docs/PILOT.md` |
| Entity / Stripe live | **Not yet** — minor founder; guardian-assisted banking/Stripe planned |

Positioning for YEA: **build complete enough to demo and pilot; commercial validation is the next milestone this grant funds.**

---

## Team

- **Ethan Taub** — founder / builder (product, Go API, SDK, dashboard, deploy). Age 16, US student.  
- **Parent/guardian** — required for contracts, KYC, Stripe, and any grant disbursement logistics while under 18 (see `docs/FOUNDERS.md` and `SUBMIT_CHECKLIST.md`).  
- Advisors/mentors: open to YEA mentorship network; no formal board yet.

---

## Use of funds (≤ $5,000)

All amounts are planned one-time or ~12-month runway items to turn the free-tier MVP into a **pilot-ready** product. Total **$5,000**.

| Category | Amount | What it buys |
|----------|--------|----------------|
| **Hosting & database** | **$1,800** | Paid Render (or equivalent) API so pilots are not blocked by free-tier sleep/cold starts; managed Postgres (e.g. Neon/Render Postgres) for durable audit logs & multi-tenant keys; optional Vercel Pro for dashboard if needed for preview/prod stability |
| **Domain & email** | **$200** | Custom domain (e.g. agentguard.dev/com), DNS, basic transactional/support mailbox for pilots and Stripe receipts |
| **Stripe + legal consult (with guardian)** | **$1,500** | Lawyer consult on Terms/Privacy/DPA + under-18 contracting structure; filing/entity advice with parent/guardian as adult signatory; Stripe account setup under guardian-backed entity/bank KYC (test → live when ready) |
| **Marketing & demos** | **$1,500** | Short product demo video / Loom site; lightweight landing page polish; targeted outreach credits (email tools, conference student ticket or local meetup demos); printed or digital one-pagers for pitch/pilot meetings |
| **Total** | **$5,000** | |

**Not in this ask:** salaries, equity tooling, large ad buys, or inventing revenue. Stretch goals after pilots: cyber/tech E&O insurance quote, regional failover — out of scope for this microgrant.

---

## Impact (12 months if funded)

1. Always-on API + Postgres suitable for **2–5 design-partner pilots**.  
2. Guardian-backed path to **accept first dollars** (pilot fee or Pro) legally.  
3. Clear public demo + GitHub that YEA / mentors can verify.  
4. Progress reports: pilot conversations started, demos run, infra upgraded, legal/Stripe milestones — whether or not revenue closes in year one.

---

## Risks & mitigations

| Risk | Mitigation |
|------|------------|
| Under-18 contracting limits | Guardian co-sign; entity with adult officers before paid B2B (already documented) |
| Free-tier reliability hurts demos | Grant line item: paid hosting + DB |
| Policy engine still keyword/scope MVP | Honest roadmap; pilots scoped to staging + success metrics in `PILOT.md` |
| Solo founder capacity | Narrow beachhead; YEA mentorship; ship thin, measure pilots |

---

*This summary is for YEA Microgrant review. It intentionally avoids inflated traction claims.*
