# Case study template (fill after first pilot)

**Status:** blank — complete only with real pilot data. No invented metrics or logos.

---

## Title

**[Agency / company] cuts [problem] with AgentGuard on [bot type]**

*(Example shape, do not publish until true: “Agency X blocked jailbreaks on a client support bot in a 2-week pilot.”)*

---

## At a glance

| Field | Fill in |
|-------|---------|
| Customer | |
| Industry / focus | |
| Bot type | (support / sales / RAG / WhatsApp / other) |
| Stack | (OpenAI Python, etc.) |
| Pilot window | |
| Tier during pilot | Free / Pro |
| Public permission | Yes / No / anonymized only |

---

## Challenge

*2–4 sentences. Their words preferred.*

- What were they shipping?
- What risk or client ask showed up? (jailbreak, secrets, off-brand, “show us the log”)
- What had they tried? (prompts only, custom filters, nothing)

---

## Solution

*What they actually deployed.*

- Integration path: SDK / `POST /v1/evaluate` / other
- Environment: staging / one production bot
- Policies enabled: (jailbreak, secrets, custom…)
- Who reviewed the dashboard?

---

## Results

*Only numbers you measured. Strike any row you can’t support.*

| Metric | Before | After / during pilot |
|--------|--------|----------------------|
| Evaluate coverage (% of in-scope calls) | | |
| True-positive blocks / flags | | |
| False-positive rate (sampled) | | |
| Median evaluate latency | | |
| Client-visible audit examples | | |
| Decision | go / no-go / continue trial | |

**Quote (optional, approved):**

> “…” — Name, Title, Company

---

## How it worked (short)

1. …
2. …
3. …

One screenshot max: audit row with a **blocked** event (redact secrets/PII).

---

## What’s next

- Expanding to N bots / paid Pro / white-label for clients / paused because …

---

## Assets checklist before publishing

- [ ] Customer approved text + metrics (email on file)
- [ ] Logo use approved or anonymized (“US chatbot agency”)
- [ ] No production secrets or personal data in screenshots
- [ ] Links: live product / repo only if customer agrees
- [ ] Saved under `docs/gtm/case-studies/` as `YYYY-MM-customer-slug.md`

---

## Internal notes (do not publish)

| Field | Notes |
|-------|-------|
| Pilot owner (AgentGuard) | |
| Customer champion | |
| Objections hit | see `OBJECTIONS.md` |
| Pipeline row | agency name in `pipeline.csv` |
| Lessons for product | |
