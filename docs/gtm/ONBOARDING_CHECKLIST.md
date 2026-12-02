# AgentGuard — Day-0 partner onboarding checklist

**Goal:** partner goes from your reply email → a visible **blocked** audit event in **under 10 minutes**.

Use this as the handoff kit when a pilot is accepted (or when someone replies “interested”).

---

## Success metric (day 0)

| Metric | Target |
|--------|--------|
| **Time to first blocked event** | < 10 minutes from receiving API URL + key |
| **Proof** | `status: blocked` in script output **and** in `GET /v1/logs` (or dashboard Audit Log) |

If they cannot produce a block in 10 minutes, the pilot is blocked on setup — fix URL/key/policies before custom rules.

---

## What you send in the reply email

Paste / attach:

1. **Live API:** `https://agentguard-b449.onrender.com`  
2. **API key** (if enforced): their org `AGENTGUARD_API_KEY`  
3. **This checklist** (or a short link to it)  
4. **One-liner to run:**

```bash
python examples/pilot_quickstart.py
```

Optional PowerShell env:

```powershell
$env:AGENTGUARD_API_URL = "https://agentguard-b449.onrender.com"
$env:AGENTGUARD_API_KEY = "their-key"
python examples/pilot_quickstart.py
```

---

## Links (day-0 pack)

| Resource | Path / URL |
|----------|------------|
| Pilot quickstart (pass + block) | [`examples/pilot_quickstart.py`](../../examples/pilot_quickstart.py) |
| Multi-case defensive demo | [`examples/demo_evaluate.py`](../../examples/demo_evaluate.py) |
| Agency OpenAI wrap (10 lines) | [`examples/agency_integration.md`](../../examples/agency_integration.md) |
| Starter policies | [`examples/policies_starter_pack.json`](../../examples/policies_starter_pack.json) |
| Attack fixtures (defensive only) | [`examples/attack_prompts.md`](../../examples/attack_prompts.md) |
| Product quickstart | [`docs/QUICKSTART.md`](../QUICKSTART.md) |
| 2-week pilot offer | [`docs/PILOT.md`](../PILOT.md) |
| Agency one-pager | [`examples/agency_pitch_one_pager.md`](../../examples/agency_pitch_one_pager.md) |
| SDK first 5 minutes | [`sdk/README.md`](../../sdk/README.md) |
| Live API | https://agentguard-b449.onrender.com |
| Health | `GET /healthz` — see [`docs/STATUS.md`](../STATUS.md) |
| Legal | [`docs/legal/`](../legal/) |

---

## Partner path: email reply → first blocked log

```text
1. You reply with API URL (+ key) + link to pilot_quickstart.py
2. Partner runs:  python examples/pilot_quickstart.py
3. Script prints OK PASSED + OK BLOCKED  (exit 0)
4. Partner confirms:  curl -sS $API/v1/logs   → see status blocked
5. Optional: dashboard Audit Log  OR  python examples/demo_evaluate.py
6. Paste OpenAI wrap from agency_integration.md into client staging bot
```

**Cold start:** Render free tier may sleep — first `/healthz` can take 30–60s. The quickstart waits; tell them to retry once if the first hit times out.

---

## Your checklist before the kickoff call

- [ ] Org / API key created; sent securely (not in a public GitHub issue)
- [ ] Confirmed `/healthz` returns `{"status":"ok"}` after wake
- [ ] Partner ran [`pilot_quickstart.py`](../../examples/pilot_quickstart.py) successfully (screenshot or paste OK)
- [ ] Partner (or you) imported [`policies_starter_pack.json`](../../examples/policies_starter_pack.json) if their DB was empty
- [ ] Staging bot identified (one client / one environment)
- [ ] Kickoff + weekly check-in + wrap-up on calendar (see agenda below)
- [ ] Agree day-0 success metric: **≥ 1 intentional blocked event** in audit log

---

## Partner checklist (they do this)

- [ ] Clone or download repo (or copy `pilot_quickstart.py` alone — stdlib only)
- [ ] Set `AGENTGUARD_API_URL` / `AGENTGUARD_API_KEY` if needed
- [ ] Run `python examples/pilot_quickstart.py` → see **BLOCKED**
- [ ] Confirm in `GET /v1/logs` or dashboard
- [ ] Run [`demo_evaluate.py`](../../examples/demo_evaluate.py) for the fuller pass/block suite (optional, ~1 min)
- [ ] Paste the wrap from [`agency_integration.md`](../../examples/agency_integration.md) into staging
- [ ] Bring 1–2 custom policy ideas to the weekly call (vertical-specific)

---

## Weekly call agenda (30 min)

| Min | Topic |
|-----|--------|
| 0–5 | Wins / blockers since last week (blocks, false positives, latency) |
| 5–12 | Audit sample: review 3–5 blocked + 2 passed events together |
| 12–20 | Policy tuning (add/relax 1–2 rules; starter pack gaps) |
| 20–25 | Coverage: is staging traffic going through evaluate? |
| 25–30 | Next actions + go / no-go signal toward paid Pro |

**Mid-pilot (week 1):** confirm noise rate and whether OpenAI wrap is live.  
**Wrap-up (week 2):** metrics vs [`PILOT.md`](../PILOT.md) success list → written go / no-go.

---

## Related

- Outreach drafts: [`docs/outreach/emails.md`](../outreach/emails.md)  
- Use-case fit: [`docs/USE_CASES.md`](../USE_CASES.md)  
- Docs index: [`docs/README.md`](../README.md)
