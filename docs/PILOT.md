# AgentGuard pilot offer (one-pager)

**Copy, personalize, and send.** Replace bracketed fields. Keep it short — one page when pasted into email or a Google Doc.

> If you are under 18, have a parent/guardian review and co-sign before the company countersigns. See `docs/FOUNDERS.md`.

---

## Subject line ideas

- Pilot: AgentGuard guardrails for [Company] agents (2 weeks)  
- 2-week AgentGuard pilot — policy eval + audit log for [Team]

---

## Pilot offer

**To:** [Company / team name]  
**From:** [Your name], AgentGuard  
**Date:** [Date]  
**Pilot window:** 14 days starting [start date] (or upon kickoff call)

### What AgentGuard is

AgentGuard is a lightweight guardrail layer for AI agents: an evaluation API, optional Python SDK wrapping OpenAI-style calls, and a dashboard for policies and audit logs. We help you **block or flag risky tool calls** and keep a **trail of what agents tried to do**.

### Scope (in)

- Connect **one** environment (staging preferred) via API key or SDK  
- Up to **[N]** agents or **[N]** evaluate calls/day (agree on a cap)  
- Shared default policies (PII / secrets / deny-tool patterns) plus **[1–2]** custom rules you care about  
- Dashboard access for **[2–5]** reviewers  
- Kickoff (30 min) + mid-point check-in + wrap-up (30 min)  
- Weekly summary of allow / deny / error rates  

### Scope (out)

- Production SLAs, custom SSO, formal DPA countersign (available on Business path after pilot)  
- Rewriting your agent product or model prompts end-to-end  
- Guaranteeing zero unsafe actions — you retain ownership of agent behavior and oversight  

### Success metrics (agree up front)

Pick 3–5; edit freely:

1. **Coverage:** ≥ [%] of agent tool calls in the pilot scope pass through AgentGuard evaluate  
2. **Signal:** ≥ [N] true-positive blocks or flags on policies you care about (secrets, payments, exfil patterns, etc.)  
3. **Noise:** false-positive rate under [%] on sampled denials (you sample; we tune)  
4. **Ops:** median evaluate latency under [X] ms (excluding cold starts on free hosting)  
5. **Decision:** written go / no-go on a paid Pro or Business trial by wrap-up date  

### Commercial terms (pilot)

- **Fee:** $0 pilot credit **or** $[amount] flat pilot fee (choose one)  
- **Data:** Processed under our Privacy Policy; for B2B processing terms use the DPA template (`docs/legal/DPA.md`) if your counsel requires it  
- **Confidentiality:** Both sides keep non-public tech and results confidential for [12] months  
- **No warranty:** Pilot is AS IS; liability capped as in our Terms (MVP limitation of liability)  
- **Conversion:** If successful, Pro pricing starts at **$[X]/mo** or Business custom — see Pricing in the dashboard  

### Your responsibilities

- Provide a technical contact and staging credentials/API access as needed  
- Do not send production secrets or regulated data without written agreement  
- Designate someone to review audit samples within 3 business days of each check-in  

### Ours

- Stable evaluate endpoint + dashboard for the pilot window  
- Reasonable policy tuning within scope  
- Honest report of what worked and what did not  

### Acceptance

| | AgentGuard | [Company] |
|--|------------|-----------|
| Name | | |
| Title | | |
| Signature | | |
| Date | | |

**Guardian co-sign (if offeror is under 18):** ________________________ Date: ________

---

## How to use this template

1. Fill brackets; delete the under-18 line if an adult entity is the contracting party.  
2. Attach or link `docs/legal/TERMS.md` / Privacy (or published URLs once hosted).  
3. Send to one champion + one security/legal stakeholder when possible.  
4. After countersign, create their API key, set retention expectations, and schedule the three calls.  
5. At wrap-up, send metrics vs. the agreed list and a clear Pro/Business next step.
