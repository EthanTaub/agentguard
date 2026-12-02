# Client-acquisition playbook (weekly OS)

**For:** Ethan Taub — solo teen founder of AgentGuard.  
**Thesis:** Win 2–3 agency design partners with a 14-day free pilot-for-feedback trade, prove one measurable outcome on real staging bots, then convert to Pro and expand bot-by-bot.

This is an operating system, not a vision doc. Run it every week school allows. No fake traction — track replies, installs, and written feedback only.

| Doc | Use |
|-----|-----|
| [`ICP.md`](ICP.md) | Who to chase / who to cut |
| [`OFFER.md`](OFFER.md) | Exact 14-day trade |
| [`../PILOT.md`](../PILOT.md) | Sendable one-pager |
| [`../outreach/agencies.md`](../outreach/agencies.md) | Lead list |
| [`../../examples/agency_pitch_one_pager.md`](../../examples/agency_pitch_one_pager.md) | Leave-behind |

---

## GTM thesis (one sentence)

**Agencies that already ship OpenAI Python bots will trade a 14-day staging pilot for feedback (and maybe a logo) if you install with them live, prove one security/audit metric, and give a clean path to Pro — so prioritize 2–3 warm partners over spray outbound.**

---

## Funnel: Discovery → Demo → Diligence → Commitment

Use these four stages for every serious lead (Sierra-style). Do not skip.

| Stage | Goal | You do | Exit criteria |
|-------|------|--------|---------------|
| **1. Discovery** | Confirm ICP + pain + access | 15-min call: stack, bot count, who owns security questions, can they use staging this month? Score authority/pain/time/access ([`ICP.md`](ICP.md)) | Fit ≥14/20 **or** polite no |
| **2. Demo** | Live proof in their world | Screen-share: benign pass + jailbreak/secret block → show audit log. Prefer **their** staging hook; else public quickstart | They ask “how do we try this on our bot?” |
| **3. Diligence** | Remove install / trust blockers | Send [`../PILOT.md`](../PILOT.md), Terms/Privacy links, guardian note if needed; agree **one** success metric; create API key | Countersigned (or email “we’re in”) + kickoff scheduled |
| **4. Commitment** | Paid or clean end | Day-14 wrap-up: metrics + feedback form → Pro ($49/mo) or stop | Written go/no-go |

**Rule:** No Pro pitch before a demo. No free key before discovery. No silent free forever after day 14.

---

## Capacity rules (solo + school)

| Cap | Number |
|-----|--------|
| Active design-partner agencies | **2–3** max |
| Bots in free pilot per agency (week 1) | **1** |
| Bots after Pro / deepening partner | **2–3** over 30–60 days |
| New cold emails / week | **15–25** (quality > volume) |
| Discovery calls / week | **3–5** |
| Hours on GTM / school week | **5–8** focused blocks (protect sleep) |

If a fourth agency wants in, waitlist them until a slot frees or they pay Pro up front for onboarding.

---

## Channels (weekly mix)

| Channel | Weight | What “good” looks like |
|---------|--------|------------------------|
| **Partners (primary)** | ~50% | Warm intros, replies from [`../outreach/agencies.md`](../outreach/agencies.md), mutual “attach to SOW” talk |
| **Outbound** | ~25% | Short personal emails; one ask = 15-min discovery |
| **Communities** | ~15% | Helpful answers in builder/agency Discords, Indie Hackers, local/AI student groups — soft CTA to pilot, not spam |
| **Content** | ~10% | One concrete artifact / week: attack-prompt demo clip, “blocked in audit log” screenshot (sanitized), short build note |

Partners first. Content supports outbound; it is not the strategy alone.

---

## Monday–Friday operating system

Adjust times around school. Blocks are outcomes, not vibes.

### Monday — Pipeline & targets

- [ ] Review CRM / sheet: every lead in Discovery / Demo / Diligence / Commitment / Won / Lost  
- [ ] Pick **this week’s 2–3 priority agencies** (warm > cold)  
- [ ] Score any new leads on authority + pain + time + access; disqualify fast  
- [ ] Schedule or reconfirm kickoff / midpoint / wrap-up calls  
- [ ] Cold-start check: `GET /healthz` on live API before you demo anyone  

**Mon output:** Written list of who you will email/call and which stage each is in.

### Tuesday — Outbound & partner reach-outs

- [ ] Send **5–10** new personalized notes (agency ICP only)  
- [ ] Follow up **once** on threads 4–7 days old (max 2 follow-ups total, then archive)  
- [ ] Ask warm contacts for **one intro** to an agency shipping OpenAI bots  
- [ ] Attach or link one-pager / pilot — never a 12-page deck  

**Email skeleton**

1. Why them (one specific page/service you saw)  
2. What AgentGuard is (one sentence)  
3. Offer: 14-day free staging pilot for written feedback  
4. Ask: 15 minutes this week  

**Tue output:** Sends logged in `docs/outreach/` or your sheet (date, agency, stage).

### Wednesday — Discovery & demos

- [ ] Run discovery calls with the scorecard open  
- [ ] Demo live (pass/block + audit). Use [`../QUICKSTART.md`](../QUICKSTART.md) + `examples/demo_evaluate.py`  
- [ ] For fits: send [`../PILOT.md`](../PILOT.md) same day with **one** proposed success metric  
- [ ] For non-fits: send a kind no + what would make it a fit later  

**Wed output:** At least one lead moved a stage, or clear losses documented.

### Thursday — Diligence & onboarding

- [ ] Unblock legal/trust: Terms, Privacy, guardian co-sign note, staging-only data  
- [ ] Create org/API key only after kickoff is booked  
- [ ] Screen-share install until first audit event appears  
- [ ] Midpoint check-ins for active pilots: noise, false positives, missing policies  
- [ ] Write their weekly allow/deny summary (you own this early)  

**Thu output:** Pilot traffic exists, or a dated blocker (waiting on their eng).

### Friday — Commitment, content, weekly review

- [ ] Wrap-ups due this week: collect **written feedback**, go/no-go, optional logo  
- [ ] Send Pro next step or close the free key  
- [ ] Ship **one** small public proof (sanitized screenshot, short post, demo GIF)  
- [ ] Weekly numbers (see below) — 10 minutes, no storytelling  
- [ ] Pick Monday’s top 3 agencies  

**Fri output:** Scoreboard updated; calendar holds for next week.

### Weekend (optional, ≤1 hour)

- Light community replies or one intro ask. No full outbound blasts.

---

## Weekly scoreboard (honest metrics)

Track only what is real:

| Metric | Target (early) |
|--------|----------------|
| Personalized outreach sent | 15–25 |
| Replies | ≥3 |
| Discovery calls | 3–5 |
| Live demos | ≥2 |
| Pilots started (install + traffic) | 0–1 (until cap 2–3 active) |
| Written feedback collected | 1 per completed pilot |
| Pro conversions | 0–1 (celebrate the first; don’t invent) |
| Logos / quotes | Only with written permission |

**Do not** report “in talks with 40 agencies” — report stages and installs.

---

## 30 / 60 / 90 day milestones (no vanity)

| Window | Milestone |
|--------|-----------|
| **Days 1–30** | 2–3 agencies in discovery/demo; **≥1** pilot with real evaluate traffic; offer + pilot template in use |
| **Days 31–60** | ≥1 completed pilot with written feedback; Pro ask made; if paid, start bot #2 with same metric |
| **Days 61–90** | 2–3 agency relationships active (pilot or Pro); one reusable case study paragraph (real); outbound list refreshed from learnings |

If day 30 has zero installs, fix access/ICP/demo — don’t “scale” email volume.

---

## Scripts & artifacts checklist

Keep these current:

- [ ] Lead list: `docs/outreach/agencies.md`  
- [ ] Email drafts: `docs/outreach/emails.md`  
- [ ] Pilot one-pager: `docs/PILOT.md`  
- [ ] Offer detail: `docs/gtm/OFFER.md`  
- [ ] Agency leave-behind: `examples/agency_pitch_one_pager.md`  
- [ ] Demo path: `docs/QUICKSTART.md`  
- [ ] Founder/guardian: `docs/FOUNDERS.md`  

---

## Sources

Research principles encoded in this playbook:

- Agency white-label partnerships (start small, warm agencies, measurable pilots, onboarding help): https://chohaninsight.com/blog/how-to-get-b2b-saas-customers-through-white-label-agency-partnerships/  
- First white-label customer as a trade (case study/testimonial, live proof, short window): https://linked.codes/blog/first-white-label-saas-customer  
- Design partner program (small cohort, one success metric, conversion path, authority+pain+time+access): https://cybertechacceleration.com/blog/design-partner-program  
- Sierra-style design partnership stages (discovery → demo → diligence → commitment): https://review.firstround.com/sierra-design-partnership/  
- SaaS growth channels (partners, outbound, communities, content): https://jonathanrintala.com/blog/growth-hacking-guide-saas/
