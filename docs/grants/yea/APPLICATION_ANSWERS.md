# YEA Microgrant — Paste-Ready Application Answers

Use these as starting copy for the online form. Shorten if character limits require it. Keep numbers honest.

**Program:** [YEA Microgrant](https://www.yeaentrepreneur.org/programs/microgrant-program) — up to $5,000, no equity  
**Process:** Apply → Review → Pitch → Funding (within ~30 days if approved)

---

## Applicant basics (fill on form)

| Field | Suggested value |
|-------|-----------------|
| Full name | Ethan Taub |
| Age | 16 |
| Location | United States |
| Status | US student |
| Business / project name | AgentGuard |
| Website / demo | https://agentguard-b449.onrender.com |
| Code | https://github.com/EthanTaub/agentguard |
| Stage | Early-stage startup / productized MVP |
| Amount requested | $5,000 |

---

## 1. What is your business idea? / Describe your product

**Short (≈100 words):**

AgentGuard is cybersecurity for AI agents. It is a lightweight guardrail stack: a Go evaluation API, a Python SDK that wraps OpenAI-style calls, and a Next.js dashboard for policies and audit logs. Developers send agent prompts or tool calls to `/v1/evaluate`; AgentGuard allows or blocks them against policy and records what happened. Teams can go from install to a visible blocked event in under ten minutes. The MVP is live on Render and open source on GitHub. I am productizing it for B2B pilots (Free / Pro / Business), not pitching a slide deck idea.

**Longer (if the form allows):**

Companies are shipping AI agents that can call tools, read data, and take actions. Without a shared evaluation layer, risky behavior is hard to stop and harder to prove afterward. AgentGuard’s loop is evaluate → audit log → dashboard. The Python SDK (`agentguard` v0.2.0) patches OpenAI-style clients; the Go API stores logs and policies (SQLite locally, Postgres when configured); the dashboard shows blocks and policy configuration. Intended monetization is SaaS subscriptions and Business pilots after a free or low-cost design partner period. Stripe is designed but not live-charging until a parent/guardian-backed payment setup is in place.

---

## 2. What problem are you solving?

AI agents can leak secrets, follow jailbreak-style instructions, or invoke dangerous tools. Today many teams either hack together prompt filters with no audit trail, or they are not ready for heavy enterprise security suites. Builders need a **fast, installable guardrail**: block or flag risky calls and keep a log reviewers can actually open. AgentGuard targets that first mile of agent security—policy evaluation and auditability—so small teams can ship agents without flying blind.

---

## 3. Who are your customers?

**Primary (now):** Indie builders, student founders, and small product teams building OpenAI-compatible agents who need policy + audit without a security team.

**Next:** Startup and mid-market teams running internal agents who need per-org API keys, longer log retention, and a path to Pro (~$49/mo) or a custom Business pilot (DPA / SSO on the roadmap).

**Buyer:** Often a technical founder or eng lead; for Business, security or IT may join. **User:** developers integrating the SDK/API; reviewers using the dashboard.

I am not claiming enterprise Fortune 500 logos. Beachhead is teams who can start a **2-week staging pilot** from a one-page offer.

---

## 4. What progress have you made? / Traction

Be explicit—no fake revenue:

- Built and shipped a **full MVP**: Go API (`/v1/evaluate`, logs, policies, org keys), Python SDK, Next.js dashboard, CI, Docker/Render deploy.
- **Live API:** https://agentguard-b449.onrender.com (public health checks; free-tier cold starts possible).
- **Open source:** https://github.com/EthanTaub/agentguard
- Productization pack: quickstart, pilot offer template, Terms/Privacy/DPA drafts, billing stubs, under-18 founders checklist.
- **Paying customers: $0.** Closed pilots: **0.** Next milestone: first design-partner pilots and guardian-ready Stripe/entity path.

This grant is to make the product **reliable and legally ready** for those first pilots—not to pretend they already happened.

---

## 5. Tell us about your team

I am **Ethan Taub**, 16, a US student and solo technical founder. I design and build AgentGuard end-to-end (API, SDK, dashboard, docs, deploy). Because I am under 18, a **parent or guardian** will co-sign contracts, help with bank/Stripe KYC, and support grant compliance as needed. I am committed to weekly shipping, honest reporting, and learning from YEA mentorship. I do not currently have cofounders; capacity is managed by keeping the product thin and the pilot scope small.

---

## 6. How much funding are you requesting, and how will you use it?

**Request: $5,000** (maximum microgrant; no equity).

| Use | Amount |
|-----|--------|
| Hosting & managed database (always-on API + Postgres for pilots) | $1,800 |
| Domain & professional email | $200 |
| Stripe setup + legal consult with parent/guardian (Terms/entity/KYC) | $1,500 |
| Marketing & demos (demo video, landing polish, outreach for pilots) | $1,500 |
| **Total** | **$5,000** |

Funds turn a free-tier demo into a **pilot-ready** service and clear the adult-signatory path so I can accept first customers legally.

---

## 7. Why you / why now? (optional essay)

Agent products are spreading faster than lightweight governance. I care about this because I build with AI tools myself and see how easy it is for agents to do the wrong thing with no paper trail. I already shipped working software—not a pitch-only idea. At 16 I cannot yet open every vendor account alone, which is exactly why a small no-equity grant plus guardian support is the right instrument: buy reliability and legal clarity, then earn pilots with a real product. YEA’s microgrant fits that stage.

---

## 8. Impact / success metrics (if asked)

Within 6–12 months of funding I will report on:

1. Paid hosting + Postgres live (no free-tier sleep for pilot environments).  
2. Domain + support email live.  
3. Legal consult completed; guardian-backed Stripe test account (live when counsel/KYC allow).  
4. Number of **demo conversations** and **pilot offers sent** (target: ≥10 outreach; ≥2 serious pilot discussions).  
5. Whether **first pilot** kicked off (yes/no—honest either way).  
6. Revenue only if real: pilot fees or Pro subscriptions—**never inflated**.

---

## 9. Willingness / commitment checkboxes (typical)

- [x] Ages 14–24, US student  
- [x] Viable early-stage startup (MVP built)  
- [x] Committed to business development and progress reporting  
- [x] Willing to pitch if selected as a finalist  
- [x] Parent/guardian involved for under-18 compliance  

---

## One-line pitch (character-limited fields)

> AgentGuard is guardrails + audit logs for AI agents—live API, Python SDK, and dashboard—seeking $5K to go from free-tier MVP to first honest pilots.
