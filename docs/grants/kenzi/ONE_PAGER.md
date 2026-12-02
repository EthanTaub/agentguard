# AgentGuard — Kenzi Wang Scholarship One-Pager

**Founder:** Ethan Taub, age 16  
**Category:** AI (cybersecurity for AI agents)  
**Stage:** Working MVP — shipped code, live API, installable SDK, local dashboard  
**Links:** [GitHub](https://github.com/EthanTaub/agentguard) · [Live API](https://agentguard-b449.onrender.com) · Quickstart in repo `docs/QUICKSTART.md`

---

## Problem

Teams are shipping AI agents that call tools and models with little oversight. A single jailbreak-style prompt or unsafe instruction can push an agent into risky behavior. Most “AI security” talk is slides or bolted-on filters after the fact. Builders need a thin, installable guardrail they can put in front of OpenAI-style calls today.

## Product

**AgentGuard** is a lightweight guardrail stack:

1. **Go evaluation API** — `POST /v1/evaluate` checks prompts against policy rules; audit events land in logs  
2. **Python SDK (`agentguard` v0.2.0)** — `evaluate()`, `create()`, or `patch_openai()` so chat completions are checked before they hit the model; blocked calls raise `AgentGuardSecurityError`  
3. **Next.js dashboard** — audit log + policy visibility for reviewers  

Flow: agent / OpenAI client → SDK → evaluate API → allow or block → dashboard shows the trail.

## What’s shipped (proof of building)

| Piece | Status |
|-------|--------|
| Live API on Render | `https://agentguard-b449.onrender.com` (`/healthz`, `/v1/evaluate`, `/v1/logs`) |
| Python SDK | Installable from repo (`pip install -e .`); wraps OpenAI Chat Completions |
| Dashboard | Next.js app for audit logs, policies, settings |
| Docs & demos | Quickstart (<10 min), curl + Python examples, CI (Go tests, dashboard build, SDK checks) |
| Honest MVP limits | Keyword/scope policies on disk; optional shared API key; single free-tier instance (cold starts possible) |

No paid customers claimed. This is a real prototype you can clone, install, and demo end-to-end.

## Demo in under 10 minutes

```bash
cd sdk && pip install -e .
python ../examples/python_basic.py
# benign prompt passes; jailbreak-style prompt blocks
curl https://agentguard-b449.onrender.com/v1/logs
```

Then run `dashboard/` with `pnpm dev` and open the Audit Log for `status: blocked`.

## Ask

**US $10,000 Kenzi Wang Scholarship** to keep shipping:

- Paid hosting (cut Render cold starts) and basic observability  
- Broader LLM/tool adapters beyond OpenAI Chat Completions  
- Versioned policy packs + clearer dashboard policy UX  
- First 2-week pilots with staging teams (see `docs/PILOT.md`)  

**Why this fits Kenzi:** age 15–19, building in AI, prototype already live — grit shown by shipping API + SDK + dashboard, not a deck.
