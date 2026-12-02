# AgentGuard — Hacker Initiative 2026 Proposal Narrative

**Theme:** Signal/Noise (2026)  
**Project:** AgentGuard — open community security middleware for AI agents  
**Applicant:** Ethan Taub (age 16; parental consent / adult supervision for award)  
**Recommended ask:** **USD $8,500**  
**Categories:** Software/Tool Development · Community Education  
**Status:** Working MVP (Go evaluation API, Python SDK, audit dashboard); grant funds harden, open-source, and teach it — not market it as SaaS.

---

## One-sentence pitch

AgentGuard helps students and independent hackers separate **dangerous agent instructions from ordinary prompts** — evaluate → block → audit — so the next generation of builders can defend AI agents against prompt injection and misuse without buying enterprise guardrail suites.

---

## Problem: noise that looks like signal

AI agents act on text. Attackers and accidental users inject instructions that look like normal chat: “ignore previous instructions,” exfiltrate secrets, wipe files, hit cloud metadata endpoints. Cheap generative text floods the channel; **meaningful threat patterns hide in the static**.

Corporate “AI safety” products exist, but they are closed, expensive, and opaque. Students, hackerspace builders, and indie researchers — the people who actually experiment with agents first — rarely get a clear, inspectable loop: *see the policy → watch a block → read the audit trail*. That gap is a Signal/Noise problem for the hacker community, not a VC GTM problem.

## What AgentGuard is

AgentGuard is a **lightweight guardrail stack** already running as an open-ish MVP:

| Piece | Role |
|-------|------|
| **Go API** (`/v1/evaluate`, `/v1/logs`) | Policy evaluation and audit logging |
| **Python SDK** (`agentguard` v0.2.0) | Drop-in OpenAI middleware: `evaluate`, `create`, `patch_openai` |
| **Next.js dashboard** | Policy visibility and audit log review |
| **Default policies** | Prompt-injection patterns, secret exfiltration, destructive filesystem, metadata endpoints, and related agent-misuse rules |

Live evaluation endpoint (community/demo hosting): https://agentguard-b449.onrender.com  
Repo quickstart: install SDK → hit evaluate → see a **blocked** jailbreak-style prompt in logs in under ten minutes.

This is **security middleware and STEM learning infrastructure**, not a fundraising pitch for a multi-tenant SaaS company. The grant exists to keep the tool **usable, documented, and teachable** for people who will never get a corporate security budget.

## Why this fits Signal/Noise

Hacker Initiative’s 2026 theme asks for tools that help people listen carefully amid synthetic and engagement-tuned noise. AgentGuard is literally a **signal filter for agent text and tool intent**:

- Detect and block **prompt-injection / jailbreak** patterns before they reach a model or tool chain  
- Flag **secret-exfil and destructive** action language agents should not execute  
- Leave an **audit trail** so learners can inspect *why* something was blocked — provenance of a security decision, not vibes  

It also matches HI’s stated interest in **privacy- and security-respecting alternatives** and **STEM projects that teach hands-on technical skills**: students learn by wiring real evaluate calls, reading policies, and tuning false positives — media literacy for the agent era.

## Community benefit (not a customer funnel)

Grant-funded work strengthens the **worldwide hacking and student security community**:

1. **Student builders & club projects** — free, readable path to add agent guardrails without enterprise contracts  
2. **Hackerspaces / CTF-adjacent learning** — workshops on prompt injection as a systems problem (policies + logs), not a meme  
3. **Independent security researchers** — a small, forkable Go/Python surface for experiments on agent misuse defenses  
4. **Educators** — lab sheets and open docs that treat “block + explain” as the learning outcome  

We are unlikely to attract corporate, institutional, or government R&D funding for this lean educational/community track. That is exactly the gap HI prefers to fill.

## Project goals (12 months from award)

| Goal | Success measure |
|------|-----------------|
| **Reliable community instance** | Paid hosting so cold-start does not break classroom / workshop demos; public health/status docs |
| **Open-source clarity** | Clear LICENSE, contribution guide, reproducible local Docker path; SDK publishable to PyPI for students |
| **Policy & adversarial corpus** | Expanded open policy pack + documented injection/misuse examples for teaching (not a closed black box) |
| **Hands-on education** | ≥2 hackerspace or school/club workshops; open lab curriculum (evaluate → block → audit) |
| **Community signal** | Public write-ups of what blocked vs. what slipped; invite critique from hackers |

**End result we expect HI to see:** a documented, open-leaning AgentGuard that any curious teenager or hackerspace can run locally or against a stable community endpoint — plus workshop materials proving students learned to *hear* injection noise in agent traffic.

## What we will *not* use the grant for

Aligned with [HI Grant Guidelines](https://hackerinitiative.org/grant-guidelines/) exclusions:

- **No salaries or staff training**  
- **No marketing website / film / social campaign** spend (product UI already exists; this is tool hardening + education)  
- **No tuition**, endowments, or fundraising events  
- **No** positioning as equity investment or loan repayment  

Founder labor remains volunteer. Funds buy **hosting, security-testing compute/tools, workshop materials, conference/presentation fees, and open-source release infrastructure**.

## Open docs & open-source inclination

Today the monorepo ships quickstart, examples, CI, and readable policy seeds. Grant work doubles down on:

- Teaching-first docs (lab path, threat explanations in plain language)  
- Reproducible local runs so classrooms are not dependent on a single cloud vendor  
- An explicit path toward a permissive open-source release suitable for forks and classroom redistribution  
- Transparent default policies students can read, disagree with, and improve  

Security education fails when the “filter” is a sealed vendor box. AgentGuard’s value to hackers is **inspectability**.

## Why a 16-year-old applicant / lean ask

Independent student-led security tooling is core HI eligibility. Age-of-majority rules mean **parental consent / designated adult supervision** for contracting and check receipt; the technical work and community workshops remain student-led. An **$8,500** ask is intentionally lean: enough to keep a community evaluator honest and teach with it for a year — not a productized burn rate.

## Timeline (high level)

| Window | Focus |
|--------|--------|
| Award → +2 months | Hosting upgrade; interim report prep; open docs pass |
| +2–6 months | Adversarial testing corpus; policy pack; workshop #1 |
| +6–10 months | PyPI/open-source packaging; workshop #2; conference/hackerspace talk |
| By Nov 15, 2027 | Final report + close-out budget |

Reporting: interim no later than **June 15, 2027**; final no later than **November 15, 2027** (per HI application).

## Supporting links

- Live API: https://agentguard-b449.onrender.com  
- Project materials: local repo `README.md`, `docs/QUICKSTART.md`, `sdk/`, `api/`, `examples/`  
- HI program: https://hackerinitiative.org/  
- Questions to HI: grant-requests@hackerinitiative.org  

---

*This narrative is for drafting and stage-2 presentation prep. Submit final answers via HI’s online form only — not by email.*
