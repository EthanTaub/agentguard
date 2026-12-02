# AgentGuard — ready-to-paste Kenzi application answers

Use these as drafts. Shorten or personalize fields that ask about background (first-gen / resource-constrained / immigrant) with **your real story only** — do not invent identity claims.

**Scholarship:** [Kenzi Wang Scholarship](https://www.kenziwang.org/apply) · US $10,000 · rolling 2025/26 · response ~14 days

---

## Who you are

I’m Ethan Taub, 16. I build software end-to-end — I don’t stop at demos that only run on my laptop. Over the last stretch I’ve been shipping **AgentGuard**, a cybersecurity layer for AI agents: a live evaluation API, a Python SDK that wraps OpenAI-style calls, and a dashboard for audit logs and policies. I’m in the age band Kenzi funds (15–19), I’m building in AI, and I learn by shipping public repos and live endpoints people can actually hit.

---

## What you’re building

**AgentGuard** sits in front of AI agents before prompts reach the model. Apps use the Python SDK (`evaluate`, `create`, or `patch_openai`). The SDK POSTs to a Go API at `/v1/evaluate`. Unsafe or out-of-policy prompts get blocked and raise `AgentGuardSecurityError`; allowed prompts continue. Everything lands in audit logs that the Next.js dashboard can show.

Goal of the MVP: prove the **evaluate → block/allow → audit log → dashboard** loop so a builder can install the SDK and see a real block in under ten minutes.

---

## Progress / proof you’ve started

Shipped and public:

- **Monorepo:** https://github.com/EthanTaub/agentguard  
- **Live API:** https://agentguard-b449.onrender.com (`/healthz`, `/v1/evaluate`, `/v1/logs`)  
- **Python SDK v0.2.0** — installable from `sdk/`; OpenAI Chat Completions middleware  
- **Next.js dashboard** — audit logs, policies, settings  
- **Docs:** quickstart, examples (Python + curl), CI for API / dashboard / SDK  

Honest stage: **MVP, not production SaaS.** Policies are keyword/scope rules on disk; auth is an optional shared API key; hosting is a single Render free instance (cold starts after idle). No paying customers to claim yet — the proof is working code and a live evaluate/block path.

---

## Why you (fit for Kenzi)

Kenzi’s filter is **prototypes over decks**. AgentGuard already has a live API, an SDK someone can `pip install -e .`, and a dashboard that shows blocked events. I’m 16, building in AI security — a gap that gets worse as agents get tool access — and I’m iterating in public. I want the grant, office hours, and builder Discord to move from “working MVP” to “pilots and sharper product,” not to start from a pitch.

---

## How you’d use the US $10,000

Rough allocation (adjust if your costs differ):

| Use | Approx. | Why |
|-----|---------|-----|
| Reliable hosting + basic monitoring | ~$2–3k | Move off free-tier cold starts; keep evaluate latency honest for demos/pilots |
| Compute / API credits for testing | ~$1–2k | Exercise OpenAI + more agent scenarios while building adapters |
| Domain, email, small legal/entity setup with a parent | ~$1–2k | Cleaner pilots (Terms/Privacy already drafted; under-18 needs guardian path) |
| Time to build | remainder | Broader LLM/tool adapters, versioned policy packs, dashboard UX, first staging pilots |

Funds go to **building and shipping**, not school tuition (aligned with Kenzi wiring grants to builders).

---

## Demo / one-pager attachment notes

- **Primary proof:** GitHub repo + this one-pager (`docs/grants/kenzi/ONE_PAGER.md`)  
- **Live proof:** API URL + quickstart script showing pass/block  
- **Video:** ~2 min script in `VIDEO_SCRIPT.md`  

Suggested one-line for a “project link” field:

> AgentGuard — live AI-agent guardrails (Go API + Python SDK + dashboard): https://github.com/EthanTaub/agentguard · API https://agentguard-b449.onrender.com

---

## Short “elevator” (if the form has a tiny box)

I’m 16 and building AgentGuard: a live Go API, Python SDK, and dashboard that evaluate and block unsafe prompts before they hit OpenAI. MVP is shipped publicly; next is better hosting, richer policies, and first pilots.

---

## Anything else we should know?

Optional honest extras (only if true for you):

- Parent/guardian will help receive or hold funds if required for a minor.  
- Pilot offer template and founder under-18 notes already exist in the repo (`docs/PILOT.md`, `docs/FOUNDERS.md`).  
- Cold-start caveat on free Render hosting — I’m upfront about MVP limits in docs and the video.  
