# AgentGuard — agency partner one-pager

**For:** AI / chatbot agencies shipping OpenAI-backed assistants for SMB clients  
**From:** Ethan Taub, AgentGuard  
**Links:** [GitHub](https://github.com/EthanTaub/agentguard) · [Live API](https://agentguard-b449.onrender.com) · Pilot template: `docs/PILOT.md`

---

## The gap you feel on every bot delivery

Clients ask for “secure” and “on-brand” assistants. System prompts alone do not stop jailbreaks, secret-fishing, or risky tool calls once real users talk to the bot. Building a custom policy + audit stack per engagement burns margin. Doing nothing leaves an awkward conversation when something leaks in a chat transcript.

## What AgentGuard is

A **thin guardrail layer** you drop in front of OpenAI-style calls:

1. **Evaluate API** — `POST /v1/evaluate` allow/blocks prompts against org policies  
2. **Python middleware** — `pip install` SDK; `evaluate()` or `patch_openai()` before `chat.completions`  
3. **Audit dashboard** — reviewers see passed / blocked events and matched policies  

Honest MVP: keyword/pattern policies, per-org API keys, live Render demo. Not an enterprise GRC suite — a **shippable safety + audit add-on** for client bots.

## Why agencies partner

| Need | How AgentGuard helps |
|------|----------------------|
| White-label upsell | Attach “guardrails + audit log” to every chatbot SOW |
| Fast pilots | Live API + SDK; demo pass/block in minutes (`examples/demo_evaluate.py`) |
| Client trust | Visible blocks in a dashboard, not just a promise in a prompt |
| Low delivery risk | Middleware beside existing OpenAI integrations — no rewrite of the bot |

## 10-minute demo script

```bash
# Fastest — no pip (day 0)
python examples/pilot_quickstart.py

# Fuller suite
python examples/demo_evaluate.py
```

You should see benign prompts **pass** and injection / exfil fixtures **block**. Then open the dashboard Audit Log (or `GET /v1/logs`). Attack fixtures are documented in `examples/attack_prompts.md` (defensive testing only). OpenAI wrap for client bots: `examples/agency_integration.md`. Handoff kit: `docs/gtm/ONBOARDING_CHECKLIST.md`.

## Partnership shapes

1. **Tooling partner** — you resell/attach AgentGuard on client OpenAI bots; we support policy packs and pilots  
2. **2-week pilot** — one staging bot, shared default policies + 1–2 custom rules, kickoff / midpoint / wrap-up (`docs/PILOT.md`)  
3. **Referral** — intro us to a client who needs auditability; we run the technical pilot

Commercials stay light for MVP (pilot credit or flat fee → Pro monthly). No claim of “zero risk” — clients retain ownership of agent behavior; AgentGuard adds enforceable checks and a trail.

## Starter policy pack

Import or POST policies from `examples/policies_starter_pack.json` (prompt injection, secret exfil, PII keywords, destructive tools). Tune keywords per vertical (support, sales, ops) during the pilot.

## Ask

**15-minute call** or **free 2-week pilot on one client bot.**  
Reply with a preferred bot (staging URL / stack) and who owns security review on your side.

---

*AgentGuard — evaluate → block or allow → audit. Built for agencies that already ship the hard conversational work.*
