# Offer — agency design-partner pilot

Exact commercial offer for AgentGuard’s first customers.  
**This is a trade, not a discount forever.** Free time buys proof, feedback, and (optionally) a logo — then Pro.

Templates to send: [`../PILOT.md`](../PILOT.md) · Weekly motion: [`PLAYBOOK.md`](PLAYBOOK.md) · Who gets it: [`ICP.md`](ICP.md)

> If you are under 18, have a parent/guardian review and co-sign before the company countersigns. See [`../FOUNDERS.md`](../FOUNDERS.md).

---

## The offer (copy this)

**14-day AgentGuard Design Partner Pilot — $0**

For AI / chatbot agencies shipping OpenAI Python bots:

| | |
|--|--|
| **Price** | **$0** for 14 days |
| **In exchange for** | (1) written feedback at wrap-up, and (2) optional logo + short quote if the pilot succeeds |
| **Scope** | **1 staging (or low-risk) client bot** to start; expand to **2–3 bots** only if week-1 install is healthy |
| **Includes** | API key + dashboard access, starter policies, kickoff + midpoint + wrap-up, hands-on install help |
| **Success metric (pick one primary)** | ≥1 true-positive block/flag on a policy you care about **or** ≥80% of in-scope tool/chat calls pass through evaluate with noise you accept |
| **After day 14** | Convert to **Pro ($49/mo)** for continued keys + retention, or end access cleanly — no guilt, no fake “enterprise trial” |

**Not included:** production SLAs, SSO, custom legal negotiation beyond published Terms/Privacy/DPA templates, rewriting their agent, or a guarantee of zero unsafe actions.

---

## Why this shape (encode the research)

| Principle | How we apply it |
|-----------|-----------------|
| First customer is a **trade** | Feedback + optional logo/testimonial instead of cash for the first 14 days |
| **Short window** | 14 days forces a decision; no endless free forever |
| **Live proof** | Staging bot with real evaluate traffic — not a slide deck |
| Agency white-label | Start with **2–3 warm agencies**; aim for measurable outcome + onboarding help; deepen across **2–3 client bots** over a 30–60 day partner relationship after the free window if they convert |
| Design partners | Small cohort, **one** primary success metric, explicit path to Pro |
| Sierra-style stages | Discovery → demo → diligence → commitment (see PLAYBOOK) |

---

## What they get (concrete)

1. **Org + API key** pointed at live API (`https://agentguard-b449.onrender.com` or self-hosted).  
2. **Python path:** `pip install` SDK → `evaluate()` or `patch_openai()` on their OpenAI client.  
3. **Starter policy pack** (`examples/policies_starter_pack.json`) + **1–2 custom rules** you write with them.  
4. **Dashboard** for 2–5 reviewers (audit log + policies).  
5. **Onboarding help:** you join a screen-share until the first block shows in the log (target: same kickoff call).  
6. **Three calls:** kickoff (30 min) · midpoint (~20 min) · wrap-up (30 min).  
7. **Weekly one-pager** of allow / deny / error counts (even if you’re the one writing it).

## What you get (the trade)

Must collect by wrap-up:

- [ ] **Written feedback** (5–10 bullets or a short form): what worked, what was noisy, whether they’d attach this to client SOWs  
- [ ] **Go / no-go** on Pro (or a dated “revisit on [date]”)  

Optional if they agree in writing:

- [ ] **Logo** on site / one-pager (“Design partner”)  
- [ ] **2–3 sentence quote** with name + title + agency  
- [ ] **Anonymous metrics** you can cite (“blocked N secret-shaped prompts in 14 days on a staging bot”)

No fake logos. No invented quotes. If they say no to logo, still take the feedback.

---

## Conversion path (day 14)

| Outcome | Next step |
|---------|-----------|
| **Success metric hit + champion happy** | Send Pro Checkout / invoice path (`$49/mo`); keep same org; extend retention |
| **Useful but noisy** | 7-day Pro trial **or** one paid tuning week — then decide; don’t silently extend free |
| **No install / no traffic** | End pilot; offer to reopen when they have a bot — do not keep free keys idle |
| **Wants Business / DPA / SSO** | Park as “post-Pro”; only after Pro payment or a paid custom pilot fee |

Agency expansion (after Pro): white-label / attach to **2–3 client bots** over the next 30–60 days with the same measurable outcome per bot. That is the partner motion — not a longer free tier.

---

## Talk track (15 seconds)

> “I’m Ethan — I built AgentGuard, a thin guardrail layer for OpenAI Python bots. For agencies, I’m offering a **14-day free pilot on one staging client bot** in exchange for **written feedback** and, if it works, an **optional logo**. We pick one success metric up front, I help you install live on the call, and on day 14 we either move to Pro at $49/mo or stop. No enterprise theater.”

---

## Objection handling (honest)

| They say | You say |
|----------|---------|
| “Is this used by big companies?” | “I’m early. You’re a design partner — that’s why it’s free for 14 days and why I want feedback, not a fake logo wall.” |
| “Can you guarantee safety?” | “No. You keep ownership of agent behavior. We add enforceable checks and an audit trail.” |
| “We need a DPA / legal review first.” | “Staging + non-sensitive data for the pilot. Published Terms/Privacy/DPA templates are in the repo; guardian/entity co-sign if needed. Production + signed DPA after Pro/Business.” |
| “We’re not on Python.” | “If you can POST to `/v1/evaluate` from your stack, we can still pilot. If it’s pure no-code with no hook, we’re a bad fit today.” |
| “Just leave us an account.” | “Pilot only starts after a kickoff with a bot in scope — otherwise it dies in a drawer.” |

---

## Pricing reminder

| Tier | Price | Role in this offer |
|------|-------|--------------------|
| Design partner pilot | $0 / 14 days | Trade for feedback (+ optional logo) |
| Pro | $49/mo | Default conversion |
| Business | Custom | After Pro or paid diligence — not the first ask |

See [`../BILLING.md`](../BILLING.md). Stripe may need guardian/entity KYC ([`../FOUNDERS.md`](../FOUNDERS.md)).
