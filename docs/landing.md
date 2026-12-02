# AgentGuard landing page — content outline

The Next.js app under `dashboard/` is a **gated product console** (overview, audit log, policies, settings, pricing). A marketing homepage inside that shell would fight the app chrome and API-key gate.

Use this outline for a **separate** static site, Framer/Webflow page, or future `www` route — copy-ready sections, not React.

---

## Meta

| Field | Draft |
|-------|--------|
| **Title** | AgentGuard — Guardrails for AI agents |
| **Description** | Evaluate prompts before they hit the model. Block risky calls. Keep an audit trail your team can review. |
| **Primary CTA** | Get a blocked event in 10 minutes → link to GitHub quickstart / `docs/QUICKSTART.md` |
| **Secondary CTA** | Start a 2-week pilot → `docs/PILOT.md` or contact |
| **Social proof (honest)** | Working MVP: live API, installable Python SDK, Next.js console — no fake customer logos |

---

## Section 1 — Hero

**One composition.** Brand first; one headline; one supporting line; one CTA group; one dominant visual (product: evaluate → block → audit, or a console/audit screenshot).

- **Brand:** AgentGuard  
- **Headline:** Stop risky agent calls before they reach the model.  
- **Support:** Lightweight policy evaluation and audit trails for OpenAI-style agents — API, SDK, and console.  
- **CTAs:** Quickstart · View live API  
- **Avoid in hero:** pricing tables, grant badges, agency lead counts, stat strips, floating chips on the visual  

**Visual direction (notes):** Dark console aesthetic already used in the product; prefer a real audit-log or architecture still over abstract purple glow. Full-bleed product frame, not inset cards.

---

## Section 2 — Problem (one job)

**Headline:** Agents ship. Oversight doesn’t.

**Body (short):** Jailbreak-style prompts, secret-shaped text, and out-of-scope tool instructions slip into production chats. When leadership asks what the agent tried to do, most teams have scraps of app logs — or nothing.

**Optional three beats (not cards-as-decoration — simple list):** no runtime choke point · no durable deny trail · enterprise “AI firewalls” are overkill for one bot.

---

## Section 3 — Product loop

**Headline:** Evaluate. Allow or block. Prove it.

Mirror the architecture story:

1. **SDK or HTTP** — `patch_openai()`, `create()`, or `POST /v1/evaluate`  
2. **Policy engine** — enforce or monitor against keyword/scope rules  
3. **Audit + console** — reviewers see `blocked` with matched policies  

Link: architecture deep-dive (`docs/ARCHITECTURE.md`).

---

## Section 4 — Who it’s for

**Headline:** Built for teams who ship bots this quarter.

| Audience | One line |
|----------|----------|
| Agencies | Drop-in middleware + client-facing audit trail on OpenAI builds |
| SMBs | Runtime guardrails without a security platform project |
| Internal agents | Org keys, webhooks on block, staging-first enforcement |

Expand with [`USE_CASES.md`](USE_CASES.md) — don’t paste outreach tables onto the landing page.

---

## Section 5 — Proof (demo)

**Headline:** See a block in under ten minutes.

```bash
cd sdk && pip install -e .
python ../examples/python_basic.py
```

Benign passes · jailbreak-style blocks · confirm on `/v1/logs` or the console.

Live API: `https://agentguard-b449.onrender.com` (note cold starts on free tier).

---

## Section 6 — Pricing tease

**Headline:** Simple tiers. Pilot when you’re serious.

| Free | Pro | Business |
|------|-----|----------|
| Community / staging | Keys + retention (Stripe when live) | Custom — DPA / pilot path |

CTAs: open console Pricing · read [`BILLING.md`](BILLING.md) · [`PILOT.md`](PILOT.md) for Business.

Keep dollar amounts in sync with `dashboard` `/pricing` ($0 / $49 / Custom as of MVP).

---

## Section 7 — Trust / legal footer strip

Links only — no wall of text:

- Terms · Privacy · DPA (`docs/legal/`)  
- Security notes (`api/SECURITY.md`)  
- Status / health (`docs/STATUS.md`)  

Disclaimer one-liner: *AgentGuard helps you evaluate and log agent prompts; you retain ownership of agent behavior and oversight.*

---

## Section 8 — Final CTA

**Headline:** Put a guardrail in front of your next agent.

**CTAs:** Quickstart on GitHub · Talk pilot  

Optional light line (not hero): grants & outreach live in-repo for operators — don’t lead the public page with them.

---

## Implementation notes

| Do | Don’t |
|----|--------|
| Separate marketing host or top-level `www` later | Replace dashboard `/` Overview with a splash that still requires API keys |
| Screenshot real audit UI | Fake enterprise logos or invented metrics |
| Link out to QUICKSTART / PILOT / legal | Duplicate grant application essays on the landing page |
| One CTA per section | Pill clusters, stat strips, multi-promo hero |

When a real `www` lands, keep the console at app subdomain or `/app` and point Pricing CTAs at Checkout / pilot as in [`BILLING.md`](BILLING.md).
