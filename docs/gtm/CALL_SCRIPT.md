# 15-minute discovery + demo script

**Goal:** Confirm they ship OpenAI-style bots, show evaluate → block → dashboard once, leave with a pilot yes/no or a clear next step.

**Assets:** Live API `https://agentguard-b449.onrender.com` · Dashboard (your deployed console) · Repo/quickstart · `docs/PILOT.md`

**Tone:** Questions first. Demo second. No feature dump. Offer pilot only after fit is clear.

---

## 0:00–1:00 — Open

> Thanks for the time. I’m Ethan — I built AgentGuard, a lightweight guardrail layer for OpenAI chatbots: evaluate the prompt, block risky stuff, keep an audit log. I’d love 5 minutes on how you ship bots today, then I’ll show the product live for ~5, and we can decide if a 2-week pilot is worth it.

Ask permission: *“Does that agenda work?”*

---

## 1:00–7:00 — Discovery (questions first)

Ask 4–6. Skip what they already answered in email. Take notes for `pipeline.csv`.

1. **What bots are you shipping right now?** (support, sales, RAG, WhatsApp, custom GPT, etc.)
2. **Stack?** OpenAI Python/`chat.completions`, Assistants, LangChain, something else?
3. **How do you handle jailbreaks, off-brand answers, or secret leaks today?** (prompt-only, custom filters, nothing yet, client owns it)
4. **When a client asks “what did the bot try to do?”, what can you show them?**
5. **Who feels the pain?** (you / delivery lead / client security / nobody yet)
6. **Would a drop-in middleware + small audit UI be useful on the next client bot, or only if a client demands it?**

**Listen for green lights:** OpenAI API builds, SMB clients, “we sell guardrails but built nothing concrete,” audit/compliance questions, white-label interest.

**Listen for yellow/red:** No OpenAI traffic, pure no-code builders with no API hook, multi-year enterprise RFP only, “we already have a full security platform.”

Bridge:

> Based on that, I’ll show the loop you’d plug into a Python OpenAI client — same path as a 2-week pilot.

---

## 7:00–12:00 — Live demo

Keep it to **two screens**: evaluate (or SDK example) + dashboard audit.

### A. Evaluate / block (2–3 min)

1. Show a normal prompt → **allow**.
2. Show a jailbreak or secret-shaped prompt → **block** (matched policy visible).
3. One sentence: *“This is `POST /v1/evaluate` or the Python SDK wrapping `chat.completions` — one line in their stack.”*

Optional: `patch_openai()` / quickstart if they’re engineers on the call.

### B. Dashboard (2–3 min)

1. Open audit log — same blocked event appears.
2. Point at policy / allow-deny visibility a **client reviewer** could use.
3. Mention free tier / pilot: staging one bot, limited retention; Pro if they need keys + longer retention (`$49/mo` framing from pricing).

**Do not:** walk every settings page, compare to every competitor, oversell SLAs.

---

## 12:00–15:00 — Close

Summarize *their* words:

> You’re shipping [X] on OpenAI for [SMB/clients], and today [prompt-only / no audit]. AgentGuard would sit in front of one staging bot so you can show blocks + a log.

**Ask (pick one):**

- *“Want a free 2-week pilot on one client or staging bot?”* → send `PILOT.md` + API key next steps.
- *“Should I send a one-pager + repo link for your delivery lead?”*
- *“Not a fit right now — should I check back in [month]?”*

**If yes to pilot:** agree start date, technical contact, success metric (e.g. see N real blocks, false-positive spot-check). Update `pipeline.csv` → `pilot`.

**If no:** thank them, ask one reason (for `OBJECTIONS.md` notes), set nurture date. No pressure.

---

## Cheat sheet

| Segment | Time | You do |
|---------|------|--------|
| Open | 1 min | Agenda |
| Discovery | ~6 min | 4–6 questions |
| Demo | ~5 min | Evaluate + dashboard only |
| Close | ~3 min | Pilot / send / nurture |

**After the call:** update `docs/gtm/pipeline.csv` (`status`, `last_touch`, `next_action`, `notes`) same day.
