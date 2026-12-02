# AgentGuard pilot offer (one-pager)

**Copy, personalize, and send.** Replace bracketed fields. Keep it short — one page when pasted into email or a Google Doc.

**Canonical commercial offer:** [`gtm/OFFER.md`](gtm/OFFER.md) · **Who this is for:** [`gtm/ICP.md`](gtm/ICP.md) · **Weekly motion:** [`gtm/PLAYBOOK.md`](gtm/PLAYBOOK.md)

> If you are under 18, have a parent/guardian review and co-sign before the company countersigns. See `docs/FOUNDERS.md`.

---

## Subject line ideas

- Design partner pilot: AgentGuard on [Agency]’s client bot (14 days, $0)  
- 14-day free AgentGuard pilot — feedback trade for [Agency]  
- Guardrails + audit log for [Client bot / stack] — staging pilot

---

## Pilot offer

**To:** [Agency / company name]  
**From:** Ethan Taub, AgentGuard  
**Date:** [Date]  
**Pilot window:** **14 days** starting [start date] (or upon kickoff call)  
**Fee:** **$0** (design-partner trade — see Commercial terms)

### What AgentGuard is

AgentGuard is a lightweight guardrail layer for AI agents: an evaluation API, optional Python SDK wrapping OpenAI-style calls, and a dashboard for policies and audit logs. We help you **block or flag risky prompts / tool calls** and keep a **trail of what agents tried to do**.

Honest MVP: pattern/policy evaluate + audit — not an enterprise GRC suite.

### The trade (why it’s free)

In exchange for $0 during the 14-day window, you agree to:

1. **Written feedback** at wrap-up (what worked, noise, whether you’d attach this to client deliveries)  
2. **Optional:** logo + short quote for AgentGuard’s site/one-pager **if** you judge the pilot successful (decline anytime — feedback is still required)

This is a **design partner pilot**, not an unpaid forever plan. Day 14 → Pro or clean stop.

### Scope (in)

- Connect **one** staging (or low-risk) client bot / environment via API key or Python SDK  
- Up to **[N]** evaluate calls/day (agree on a cap; default: enough for staging QA + light traffic)  
- Shared starter policies (injection / secrets / PII / deny-tool patterns) plus **1–2** custom rules you care about  
- Dashboard access for **[2–5]** reviewers  
- **Onboarding help:** screen-share until the first allow/block appears in the audit log  
- Kickoff (30 min) + mid-point check-in + wrap-up (30 min)  
- Simple weekly summary of allow / deny / error rates  

**Optional expansion (after Pro or explicit written extension):** same measurable outcome on a second/third client bot over the following 30–60 days — not an automatic free extension.

### Scope (out)

- Production SLAs, custom SSO, formal DPA countersign as a precondition (Business path after Pro; templates available in `docs/legal/`)  
- Rewriting your agent product or model prompts end-to-end  
- Guaranteeing zero unsafe actions — you retain ownership of agent behavior and oversight  
- 24/7 support or dedicated CSM  

### Success metrics (agree **one** primary up front)

Pick **one** primary metric (required). Optionally track 1–2 secondary:

**Primary (choose one):**

1. **Signal:** ≥ **[N]** true-positive blocks or flags on policies you care about (secrets, jailbreak-style prompts, exfil patterns, etc.) — suggested default **≥ 1** with a reviewed sample  
2. **Coverage:** ≥ **[80%]** of in-scope agent/chat calls in the pilot bot pass through AgentGuard evaluate  

**Secondary (optional):**

3. **Noise:** false-positive rate under **[%]** on sampled denials (you sample; we tune)  
4. **Ops:** median evaluate latency acceptable for staging (note: free hosting may cold-start)  
5. **Decision:** written go / no-go on **Pro ($49/mo)** by wrap-up date  

### Commercial terms (pilot)

- **Fee:** **$0** for 14 days in exchange for written feedback (+ optional logo/quote if successful)  
- **Conversion:** If successful → **Pro at $49/mo** (dashboard Pricing / Stripe when live). If not → access ends; no hard feelings  
- **No silent extension:** Free keys are not left open after day 14 without a written Pro start or a dated revisit  
- **Data:** Staging / non-sensitive preferred. Processed under our Privacy Policy; DPA template (`docs/legal/DPA.md`) if counsel requires it for later production  
- **Confidentiality:** Both sides keep non-public tech and results confidential for **[12]** months  
- **No warranty:** Pilot is AS IS; liability capped as in our Terms (MVP limitation of liability)  

### Your responsibilities

- Provide a technical contact and staging access as needed within the pilot window  
- Do not send production secrets or regulated data without written agreement  
- Designate someone to review audit samples within 3 business days of each check-in  
- Return written feedback at wrap-up (required for the $0 trade)  

### Ours

- Stable evaluate endpoint + dashboard for the pilot window  
- Hands-on install help at kickoff  
- Reasonable policy tuning within scope  
- Honest report of what worked and what did not  

### Acceptance

| | AgentGuard | [Agency / Company] |
|--|------------|-------------------|
| Name | Ethan Taub | |
| Title | Founder | |
| Signature | | |
| Date | | |

**Guardian co-sign (if offeror is under 18):** ________________________ Date: ________

---

## How to use this template

1. Fill brackets; keep the under-18 guardian line — do not invent adult signatories.  
2. Attach or link `docs/legal/TERMS.md` / Privacy (or published URLs once hosted).  
3. Send only after a short discovery call confirms stack + staging access ([`gtm/PLAYBOOK.md`](gtm/PLAYBOOK.md)).  
4. After countersign (or clear email “we’re in”), create their API key, set retention expectations, schedule the three calls.  
5. At wrap-up: metrics vs. the agreed **primary** metric, collect written feedback, ask optional logo, clear **Pro or stop**.

---

## Related

- Offer detail & talk track: [`gtm/OFFER.md`](gtm/OFFER.md)  
- ICP & disqualify list: [`gtm/ICP.md`](gtm/ICP.md)  
- Audience framing: [`USE_CASES.md`](USE_CASES.md)  
- Marketing tiers / Stripe stubs: dashboard **Pricing** · [`BILLING.md`](BILLING.md)  
- Live demo for the kickoff call: [`QUICKSTART.md`](QUICKSTART.md)  
- Legal pack: [`legal/TERMS.md`](legal/TERMS.md) · [`legal/PRIVACY.md`](legal/PRIVACY.md) · [`legal/DPA.md`](legal/DPA.md)  
- Founder / guardian: [`FOUNDERS.md`](FOUNDERS.md)
