# Follow-up email templates

Use after the cold email in `docs/outreach/emails.md`. Keep short. One ask. No apology loops.

**From:** Ethan Taub — AgentGuard \<agentguard@agentmail.to\>  
**Reply check:** AgentMail inbox for that address.

Replace `[Agency]`, keep personalization light (one line max from `leads.json`).

---

## Day 3 — bump

**When:** 3 calendar days after first send, no reply.  
**Subject:** Re: [original subject]  
*(or)* Quick bump — AgentGuard for [Agency]

---

Hi [Agency] team,

Following up once in case this got buried.

AgentGuard is drop-in middleware for OpenAI `chat.completions`: evaluate → block jailbreaks/secret leaks → audit dashboard. Free 2-week pilot on one client bot if useful.

Repo: https://github.com/EthanTaub/agentguard  
Live API: https://agentguard-b449.onrender.com

Worth 15 minutes, or should I leave it?

Ethan

---

## Day 7 — value nudge

**When:** 7 days after first send, still no reply.  
**Subject:** One concrete thing AgentGuard does for chatbot builds

---

Hi [Agency] team,

Short version of what I’d show on a call:

1. Hit `/v1/evaluate` (or the Python SDK) with a jailbreak / secret-shaped prompt → **blocked** with matched policy.
2. Same call shows up in the dashboard audit log so a client reviewer can see *why*.

That’s the whole product loop — no platform migration. Happy to run it live in 15 minutes, or send a 2-week pilot key for one staging bot.

If timing’s off, a one-word “later” is fine and I’ll pause.

Ethan  
AgentGuard

---

## Day 14 — close the loop

**When:** 14 days after first send, still no reply.  
**Subject:** Closing the loop — AgentGuard

---

Hi [Agency] team,

I’ll close the loop on AgentGuard so I’m not cluttering your inbox.

If guardrails + an audit trail for OpenAI chatbot builds become useful later, reply anytime — or grab the open-source quickstart: https://github.com/EthanTaub/agentguard

Thanks for reading the earlier note.

Ethan

---

## Cadence notes

| Day | Action |
|-----|--------|
| 0 | Cold email sent |
| 3 | Day-3 bump |
| 7 | Day-7 value nudge |
| 14 | Soft close |
| After 14 | Move `pipeline.csv` status to `nurture` or `closed` — no more email unless they reply or you have a real trigger (new feature, case study, mutual intro) |

**If they reply “busy” / “Q2”:** set `next_action` to that date; do **not** keep bumping weekly.  
**If they book a call:** status → `call_booked`; use `CALL_SCRIPT.md`.  
**Stop** the sequence on any reply (positive or negative).
