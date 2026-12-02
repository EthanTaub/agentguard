# AgentGuard — Hacker Initiative 2026 Budget

**Recommended ask: USD $8,500**  
**Range considered:** $5,000–$12,000 (lean preference)  
**Project location:** United States (student-led; remote-friendly workshops)  
**Period of performance:** ~12 months from award (target close-out by November 2027 reporting deadline)

## Principles (eligibility-safe)

Per [Hacker Initiative Grant Guidelines](https://hackerinitiative.org/grant-guidelines/):

- **No salaries or staff training** — founder/volunteer labor is unpaid  
- **No** website/marketing/film production budget lines  
- **No** tuition, endowments, deficit funding, or fundraising events  
- Spend concentrates on **software/tool infrastructure**, **security testing resources**, **community education materials**, and **conference/presentation fees**

Awarded grants may be for less than requested; line items below are ordered so a reduced award can cut Contingency first, then scale workshop travel.

---

## Summary

| # | Category | Amount (USD) | HI form tags (suggest) |
|---|----------|-------------:|------------------------|
| 1 | Community evaluation hosting & reliability | $2,400 | Software/Tool Development |
| 2 | Security testing compute, corpora & tooling | $2,200 | Software/Tool Development · Research Project |
| 3 | Open-source release & packaging infrastructure | $900 | Software/Tool Development |
| 4 | Hands-on STEM / hackerspace workshop materials | $1,400 | Community Education · Equipment purchase |
| 5 | Conference / hackerspace presentation fees & travel | $1,100 | Conference Fees · Community Education |
| 6 | Contingency (≤10%) | $500 | — |
| | **Total ask** | **$8,500** | |

**Other funding:** None secured and none expected from corporate, institutional, or government sources for this community/education track. (Update this sentence on the form if anything changes before submit.)

---

## Line-item detail

### 1. Community evaluation hosting & reliability — $2,400

| Item | Estimate | Purpose |
|------|--------:|---------|
| Always-on API hosting (e.g. Render/Fly paid plan, 12 mo) | $1,800 | Eliminate free-tier cold starts that break classroom demos of evaluate → block → audit |
| Managed DB / backups for audit logs (community instance) | $480 | Keep workshop audit trails available for teaching |
| Domain + DNS + basic uptime/status monitoring | $120 | Stable hostname students can bookmark; detect outages before workshops |

**Geographic note:** Cloud regions serving US/EU learners; no permanent office lease.

### 2. Security testing compute, corpora & tooling — $2,200

| Item | Estimate | Purpose |
|------|--------:|---------|
| Adversarial / prompt-injection test corpus licenses or curated dataset fees | $600 | Expand open teaching examples beyond keyword seeds (jailbreak, exfil, tool-misuse) |
| Ephemeral compute credits for fuzz / regression runs against policies | $800 | Measure false-positive vs. miss rate; publish findings for community critique |
| Security scanning / dependency / container scanning tooling (annual) | $400 | Keep the open tool surface honest for students cloning the repo |
| Isolated sandbox account credits (cloud metadata / abuse-pattern rehearsal in lab only) | $400 | Safe reproduction of “why this policy exists” demos for workshops |

**Not funded:** salaries for testers; “staff training”; offensive tooling aimed at unauthorized systems.

### 3. Open-source release & packaging infrastructure — $900

| Item | Estimate | Purpose |
|------|--------:|---------|
| Code signing / package publishing costs (PyPI trusted publishing setup, signing keys hardware if needed) | $250 | Students `pip install` a verified community build |
| Artifact storage / CI minutes beyond free tiers | $350 | Reproducible builds for Go API + SDK + dashboard |
| Permissive license counsel hour (one-time, OSS release wording only) | $300 | Clear redistribution for classrooms/hackerspaces (not entity formation for SaaS) |

**Not funded:** marketing site redesign; paid social; book/film production.

### 4. Hands-on STEM / hackerspace workshop materials — $1,400

| Item | Estimate | Purpose |
|------|--------:|---------|
| Printed lab sheets / zine-style policy cheat sheets (non-book curriculum packs) | $350 | Evaluate → block → audit exercises for clubs |
| Loaner USB / small compute aids for in-person labs (e.g. flash drives with offline examples) | $450 | Equipment for students without reliable laptops |
| Venue / materials fees for 2 community workshops | $400 | Hackerspace or student-club sessions on agent misuse defenses |
| Accessibility / captioning for remote workshop recordings *if* hosted as education artifacts | $200 | Inclusion for distributed learners (not a media production project) |

### 5. Conference / hackerspace presentation fees & travel — $1,100

| Item | Estimate | Purpose |
|------|--------:|---------|
| Event registration / table fees (security or STEM student events) | $400 | Share AgentGuard labs with peer hackers |
| Domestic travel + lodging for 1–2 community talks | $700 | Present Signal/Noise framing: hearing injection in agent traffic |

Minor applicant travel requires **guardian approval** and adult accompaniment as needed.

### 6. Contingency — $500

Cloud price changes, workshop venue deposits, or unexpected CI/signing fees. Unused contingency returns in the close-out budget narrative (or is reallocated only within eligible categories with HI notification if material).

---

## Spend timeline

| Phase | When | Spend focus | Rough burn |
|-------|------|-------------|------------|
| A | Award → month 2 | Hosting upgrade; monitoring; interim report | ~$1,200 |
| B | Months 2–6 | Security corpora/compute; workshop #1 materials | ~$3,000 |
| C | Months 6–10 | Open-source packaging; workshop #2; talk travel | ~$3,300 |
| D | Months 10–12 | Remaining hosting months; contingency; final report | ~$1,000 |

Exact months depend on award timing (HI announces by **December 21, 2026**; checks within ~3 weeks of notification per FAQ).

---

## If HI awards less than $8,500

| Award floor | Keep | Defer |
|-------------|------|-------|
| **~$6,500** | Hosting + security testing + 1 workshop | Second workshop travel; shrink contingency |
| **~$5,000** | Hosting (partial year) + core security testing + open docs/packaging on volunteer time | Conference travel; second workshop |

---

## Form blurb (paste into “Intended Use of Grant”)

> We request **$8,500** for a 12-month lean budget with **no salaries**. Funds cover (1) always-on community hosting so students can demo evaluate→block→audit without free-tier cold starts, (2) security-testing compute and open adversarial examples for teaching prompt injection / agent misuse defenses, (3) open-source packaging infrastructure (PyPI/signing/CI), (4) hands-on workshop materials for hackerspaces and student clubs, and (5) modest conference/hackerspace presentation fees and domestic travel. Geographic base: United States, with remote-friendly education. No other funding is secured. Supporting materials: live API https://agentguard-b449.onrender.com and project repository documentation.

---

## Close-out tracking (for HI reports)

Keep a simple ledger: date, vendor, category (1–6), amount, receipt link.  
Interim contribution description due **by June 15, 2027**; final report + close-out budget **by November 15, 2027**.
