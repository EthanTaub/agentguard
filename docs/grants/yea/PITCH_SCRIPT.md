# AgentGuard — YEA Pitch Script (3–5 minutes)

**Audience:** YEA Microgrant committee (supportive, viability + impact)  
**Goal:** Prove it’s real software, an honest early stage, and that $5K unlocks first pilots  
**Props:** Browser tab with live API health or quickstart demo; GitHub; optional 30-sec screen share of dashboard audit log

**Timing guide:** ~3:30 core + ~1:00 buffer for Q&A wind-down. Cut optional lines marked *[trim]* if time is short.

---

## Opening (0:00–0:30)

Hi, I’m **Ethan Taub**. I’m **16**, I’m a student in the US, and I built **AgentGuard**—cybersecurity for AI agents.

In one sentence: AgentGuard lets a team **evaluate** what an agent is about to do, **block** risky prompts or tool calls, and keep an **audit log** they can actually open in a dashboard.

I’m not here with fake revenue. I’m here with a **working product** and a clear ask: **$5,000**, no equity, to make it **pilot-ready**.

---

## Problem (0:30–1:00)

AI agents don’t just chat anymore—they call tools, touch files, and hit APIs. When something goes wrong—a jailbreak-style prompt, a secret in the wrong place—most early teams have **no shared policy layer** and **no trail**.

Enterprise security suites exist, but they’re heavy. Student builders and small product teams need something they can install in **under ten minutes**, not a six-month GRC project.

That’s the gap AgentGuard fills: the **first guardrail + audit loop**.

---

## Solution / demo (1:00–2:15)

AgentGuard is three pieces that already work together:

1. A **Go API** with `POST /v1/evaluate`  
2. A **Python SDK** so you can wrap OpenAI-style calls  
3. A **Next.js dashboard** for policies and audit logs  

It’s live today at **agentguard-b449.onrender.com**, and the code is on GitHub under **EthanTaub/agentguard**.

*[Demo — 45–60 seconds]*  
“Here’s the loop: a benign prompt passes; a jailbreak-style prompt is **blocked**; the dashboard—or `/v1/logs`—shows the event. Install the SDK, point at the API, see a block. That’s the product.”

*[trim if needed: mention Free / Pro ~$49 / Business pilot path without dwelling on Stripe stubs]*

Business model is B2B SaaS: free for experiments, Pro for keys and retention, Business after a successful pilot. Stripe and legal docs are **prepared**, not live-charging yet—because I’m under 18 and I’m doing that **with a parent or guardian**, the right way.

---

## Traction — honest (2:15–2:45)

What I’ve shipped:

- Full monorepo MVP with CI  
- Live public API  
- SDK v0.2.0  
- Pilot offer template and productization docs  

What I have **not** claimed:

- No paying customers yet  
- No closed pilots yet  

That honesty is intentional. The next milestone is **first design partners**—two-week staging pilots with clear success metrics—not inventing logos for a slide.

---

## Why me / why YEA (2:45–3:15)

I build with AI tools myself. I care that agents can fail loudly or quietly with no paper trail. I’ve already put in the engineering hours so the grant doesn’t fund a blank canvas—it funds **reliability and legitimacy**.

YEA’s microgrant fits: ages 14–24, US student, early-stage, **no equity**. I’m ready to pitch, take feedback, and report progress.

---

## Ask & use of funds (3:15–3:50)

I’m requesting **$5,000**:

| Amount | Use |
|--------|-----|
| **$1,800** | Paid hosting + managed database so pilots don’t hit free-tier sleep and cold starts |
| **$200** | Domain and email that look like a real vendor |
| **$1,500** | Legal consult + Stripe path **with my guardian** |
| **$1,500** | Demo video, landing polish, and outreach to get those first pilot conversations |

That turns “cool student project on free hosting” into “something a team can trust for a two-week pilot.”

---

## Close (3:50–4:10)

If you fund AgentGuard, you’re funding **agent safety infrastructure** built by a young founder who already ships—and who will measure success by **real demos, real pilot talks, and real dollars only when they exist**.

Thank you. I’m happy to take questions—or show the evaluate call live again.

---

## Backup Q&A (practice these)

**“What’s your competitive moat?”**  
Speed and simplicity for early teams. We’re not claiming to beat full enterprise model firewalls on day one. We win by time-to-value and an audit trail builders will actually use. Depth comes from pilots and policy packs.

**“How do you make money?”**  
Subscriptions (Pro) and Business pilots after a free or low-cost design partner period. No revenue yet; pricing surface exists; Checkout waits on guardian/entity KYC.

**“You’re 16—how do contracts work?”**  
Parent/guardian co-sign; entity with adult officers before serious B2B; grant funds the legal consult to do that correctly. I don’t fake age on KYC.

**“What if the API is slow?”**  
Free-tier cold starts are real today—that’s exactly why hosting/DB is the largest product line in the ask.

**“Who is your first customer?”**  
Technical founders shipping agents who will try a staging pilot from our one-pager. Outreach is the post-grant focus alongside infra.

**“What happens if we say no?”**  
I keep shipping on free tier and hunting free mentors/pilots—but reliability and legal readiness will be slower. The grant compresses that into months, not a year of friction.

---

## Delivery notes

- Speak at a steady pace; pause after the ask so the number lands.  
- Prefer **one live demo** over many slides.  
- Never invent MRR, users, or logos.  
- If interrupted, jump to: problem → demo → $5K breakdown → close.  
- Bring guardian contact info if the committee asks about disbursement.
