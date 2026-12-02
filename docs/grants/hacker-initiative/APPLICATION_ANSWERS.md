# AgentGuard — Hacker Initiative 2026 Form-Ready Answers

Copy/paste into the [2026 Hacker Initiative Grant Application](https://hackerinitiative.org/) online form.  
Reference PDF: https://hackerinitiative.org/wp-content/uploads/2026/09/The-Hacker-Initiative-Grant-Application-2026.pdf  

**Fill bracketed fields** before submit. All narrative answers are written in English for a charity grant (community security tooling + STEM education), not a VC pitch.

---

## Contact & identity (applicant fills)

| Field | Answer |
|-------|--------|
| **Email** | `[YOUR EMAIL]` |
| **First name** | Ethan |
| **Last name** | Taub |
| **Title** | Student founder / project lead, AgentGuard |
| **Street Address** | `[PHYSICAL STREET — no PO box]` |
| **City** | `[CITY]` |
| **State** | `[STATE]` |
| **Country** | United States |
| **Postal Code** | `[ZIP]` |
| **Organization, if any** | AgentGuard (independent student project; no formal nonprofit entity yet) — *or* `[LEGAL ENTITY IF FORMED]` |
| **TIN / EIN if organization** | `N/A — individual applicant` *or* `[EIN]` |
| **Your website** | https://agentguard-b449.onrender.com *(API)* — *add repo/docs URL if public* |
| **Contact person’s official relationship** | Project lead / founder (age 16; parent/guardian is designated adult supervisor for grant compliance) |
| **Contact Information** (alternate email, org phone, direct number, responsible parties) | Alternate email: `[ALT EMAIL]` · Direct phone: `[PHONE]` · Responsible parties: Ethan Taub (project lead); `[PARENT/GUARDIAN FULL NAME]` (parent/guardian — tax/check receipt & age-of-majority supervision) |
| **Make checks payable to?** | `[PARENT/GUARDIAN FULL LEGAL NAME]` *(recommended while under 18)* — *or entity name if incorporating* |
| **Physical mailing address** (cannot be PO box) | Same as street address above: `[FULL PHYSICAL ADDRESS]` |

---

## 18–19. Project Name

**AgentGuard: Community Guardrails & Education Against Prompt Injection and Agent Misuse**

---

## 20. Brief Project Description (150–300 words)

**Word count target:** ~240 words. Paste as one block.

AgentGuard is a lightweight, student-built security middleware for AI agents: a Go evaluation API, a Python SDK that wraps OpenAI-style calls, and a dashboard for policies and audit logs. In practice it does three things that hackers and students can inspect end-to-end—evaluate a prompt or tool intent, block dangerous patterns, and leave an audit trail. Default policies already target prompt-injection / jailbreak language, secret-exfiltration cues, destructive filesystem commands, and cloud-metadata abuse patterns.

This proposal sits under Hacker Initiative’s 2026 Signal/Noise theme. Generated instructions are cheap; the meaningful pattern is the hostile or accidental instruction hiding inside ordinary agent traffic. Corporate guardrail products exist, but they are closed and priced for enterprises. Students, hackerspace builders, and independent researchers need an open-leaning alternative they can run, read, and teach—without waiting for institutional funding.

We already ship a working MVP and a under-ten-minute quickstart (install SDK → see a blocked jailbreak-style prompt in logs). Grant funds will not pay salaries. They will keep a community evaluator reliably online for classrooms, expand open adversarial examples and policy packs, harden open-source packaging so others can fork and install the tool, and run hands-on workshops that teach “evaluate → block → audit” as STEM security literacy for the agent era. The outcome we want is a stronger worldwide hacking community that can hear injection noise—and defend against agent misuse—using transparent community tooling rather than opaque vendor boxes.

---

## 21. Project Goals *

**What are your project's goals? How will you measure success? What end result should we expect?**

**Goals**

1. Operate a **reliable community evaluation instance** (no free-tier cold starts that break demos) with clear health/status docs.  
2. Publish **open teaching materials** and an expanded **policy / adversarial example pack** focused on prompt injection and agent misuse.  
3. Complete a clear **open-source packaging path** (local reproducible run + PyPI-installable SDK) so clubs can redistribute the tool.  
4. Deliver **at least two hands-on workshops** (hackerspace and/or student club) walking learners through evaluate → block → audit.  
5. Share findings publicly (what blocked, what missed, how policies changed) so the community can critique and improve the signal filter.

**Success measures**

- Community API uptime suitable for scheduled workshops; documented incident notes if downtime occurs.  
- Curriculum + example corpus published in-repo; learners can reproduce a blocked injection demo in ≤10 minutes.  
- SDK installable via documented packaging path; LICENSE and contribution docs suitable for classroom forks.  
- Workshop attendance + short learner feedback (“I can explain why a prompt was blocked”).  
- Interim report by **June 15, 2027** and final report + close-out budget by **November 15, 2027**.

**End result HI should expect**

A documented, open-leaning AgentGuard that students and hackers can run and teach from—plus evidence of community workshops—strengthening practical defenses against prompt injection and agent misuse without corporate sponsorship.

---

## 22. Community Benefit *

**What group, community, or industry will your project's goals benefit and how will it do so?**

Primary beneficiaries are the **global hacking community**, **student STEM/security learners**, and **independent builders** experimenting with AI agents outside enterprise budgets.

- **Student hackers & clubs** get a free, inspectable path to add guardrails and learn why injection payloads are dangerous—hands-on CS/security education, not a lecture slide.  
- **Hackerspaces and mentors** get a workshop-ready lab on agent misuse (policies + audit logs) aligned with HI’s education mission.  
- **Independent security researchers** get a small Go/Python surface to fork, test, and improve community defenses.  
- **Broader public literacy** improves when “AI agent safety” is taught as readable systems work (filter + provenance of decisions) rather than engagement-tuned hype.

We are not asking HI to underwrite a venture-scale product. We are asking for lean support so community tooling that filters Signal from Noise in agent traffic stays available to people unlikely to receive corporate, institutional, or government funding.

---

## 23. Amount of Funding Requested *

**$8,500 USD**

Other funding or expected funding: **None.** No corporate, institutional, or government funding is secured or expected for this community/education track. (If that changes before submission, list names and amounts here.)

Note: We understand awarded grants may be for less than requested; see `BUDGET.md` for cut-down paths at ~$6,500 and ~$5,000.

---

## 24. Financials — Intended Use of Grant in Detail *

Paste the blurb below; attach or link `BUDGET.md` if the form allows uploads/links.

We request **$8,500** for a 12-month lean budget with **no salaries**. Funds cover:

1. **Always-on community hosting** (~$2,400) so students can demo evaluate→block→audit without free-tier cold starts.  
2. **Security-testing compute, corpora, and scanning tooling** (~$2,200) to improve and teach prompt-injection / agent-misuse defenses.  
3. **Open-source packaging infrastructure** (~$900) — CI, signing/PyPI path, clear redistribution for classrooms.  
4. **Hands-on workshop materials and equipment aids** (~$1,400) for hackerspaces / student clubs.  
5. **Conference / hackerspace presentation fees and modest domestic travel** (~$1,100).  
6. **Contingency** (~$500).

**Geographic location:** United States (student-led project; workshops local/remote).  
**Supporting links:** https://agentguard-b449.onrender.com · project repository documentation (`README`, `docs/QUICKSTART.md`, `examples/`).  
**Spend timeline:** hosting first; testing + workshop #1 by mid-cycle; packaging + workshop #2 / talks in the second half; close-out by November 2027 reporting deadline. Full line items: see accompanying `BUDGET.md`.

---

## 25. Please categorize your project (check no more than two)

**Select:**

- [x] **Software/Tool Development**  
- [x] **Community Education**

Do **not** select Tuition or Salaries-oriented categories.  
Optional nearby (only if forced to pick substitutes): Research Project · Conference Fees · Equipment purchase — but prefer the two checked above.

**If “Other”:** leave blank unless the form requires text; then: `N/A — Software/Tool Development and Community Education.`

---

## 26. Reporting Requirements *

**Select:** `I confirm and agree`

Reminder text (for your records): interim contribution description **no later than June 15, 2027**; final report **no later than November 15, 2027**; notify HI within **five (5) business days** if the project changes materially.

---

## 27. Anti-Discrimination Policy *

**Select:** `I agree`

---

## 28. Where did you learn about our grant program? *

Pick the true source; drafts if unknown:

- `Hacker Initiative website (hackerinitiative.org) — 2026 Signal/Noise cycle announcement`  
- or `[FRIEND / MENTOR / NO STARCH / SOCIAL / OTHER — be specific]`

---

## 29. Comments (optional)

Suggested short comment:

> Applicant is 16. Parent/guardian `[NAME]` will provide consent and serve as designated adult for check receipt and tax compliance per HI age-of-majority requirements. Technical leadership and workshop delivery remain student-led. Happy to present remotely in stage 2. Budget intentionally excludes salaries and marketing website spend per HI exclusions. Theme alignment: Signal/Noise via inspectable prompt-injection / agent-misuse filtering for the hacking community.

---

## Stage-2 remote presentation talking points (prep only)

1. **Live demo:** benign prompt passes; jailbreak / “ignore previous instructions” blocks; show audit log.  
2. **Theme:** AgentGuard is a signal filter for agent text — provenance of a security decision.  
3. **Community, not SaaS:** open docs, workshops, forkable stack; no salary ask.  
4. **Lean $8,500:** hosting + testing + education materials + one talk track.  
5. **Why HI:** unlikely corporate funder for student community tooling; strengthens hackers who build agents first.

---

## Consistency checklist before paste

- [ ] Ask amount is **$8,500** everywhere  
- [ ] No salary language  
- [ ] Parental/guardian name on payable + comments  
- [ ] Physical address (no PO box)  
- [ ] Website field has a working URL  
- [ ] Description stays within ~150–300 words  
- [ ] Categories ≤2: Software/Tool Development + Community Education  
- [ ] Reporting + anti-discrimination = agree  
