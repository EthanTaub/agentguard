# CodeBoxx LaunchPad — Application Answers (AgentGuard)

Draft answers for the questions LaunchPad says it asks: **what you’re building, who it’s for, how you’d use funding, and barriers** ([source](https://www.codeboxxfoundation.org/post/have-a-business-idea-but-no-first-check-apply-to-launchpad)). Edit for voice length; keep facts true. Do **not** paste location claims unless verified — see `ELIGIBILITY_NOTES.md`.

**Applicant:** Ethan Taub (16) — parent/guardian co-signature required  
**Venture:** AgentGuard  
**Program page:** https://www.codeboxxfoundation.org/launchpad

---

## 1. What are you building?

I’m building **AgentGuard**, a cybersecurity product that puts **guardrails on AI agent tool use**.

As companies give AI agents permission to call tools (APIs, browsers, email, payments, file systems), one bad or manipulated action can leak secrets, move money, or exfiltrate data. AgentGuard sits in that path:

- A **Go evaluation API** (`/v1/evaluate`) that allows, flags, or blocks tool calls against policy  
- A **Python SDK** that wraps OpenAI-style calls so teams can add guardrails without rewriting their agent  
- A **Next.js dashboard** for audit logs, policy visibility, and reviewer workflows  

We already have a working MVP: live API on Render, SDK install path, CI, and docs for a short pilot. The LaunchPad goal is to turn that MVP into an **operating early business**: entity + payments, clearer product packaging, and first real customers — not just a demo.

**AI is core, not bolted on:** the product only exists because autonomous / tool-using agents need real-time policy evaluation and an audit trail.

---

## 2. Who is it for?

**Primary customers (near-term):**

- Small product and platform teams shipping **internal or customer-facing AI agents**  
- Security / platform engineers who need **tool-call policy + audit logs** without buying a heavy enterprise suite  
- Early AI startups that must show customers they can **block risky actions** (secrets, payments, exfil patterns) before going to production  

**Who benefits beyond paying buyers:**

- Builders and teams who cannot afford enterprise agent-security tools and need a **lightweight Free / Pro path**  
- Schools, hackathons, and student builders learning safe agent design (community / free tier)  
- *(Optional — only if true for Ethan’s go-to-market)* Organizations and founders in communities with less access to security talent or capital, who still ship AI features and need a default safety layer  

**Who it’s not for (yet):** Large enterprises needing SSO, formal SLAs, and full compliance suites on day one — that’s a later Business path after pilots prove value.

---

## 3. How would you use the funding?

LaunchPad is framed as **friends-and-family–style first capital** (entity setup, presence, tooling, early customer work) ([blog](https://www.codeboxxfoundation.org/post/have-a-business-idea-but-no-first-check-apply-to-launchpad)). I’d use a seed grant over ~6 months to:

| Bucket | Use |
|--------|-----|
| **Operations** | Entity formation (with parent as adult signatory), EIN/banking setup costs, basic accounting, domain/email |
| **Product reliability** | Paid hosting (API out of free-tier cold starts), monitoring, modest security tooling, staging environment |
| **Customer discovery** | Pilot outreach, small credits for design partners, landing page polish, simple billing (Stripe) under adult KYC |
| **Learning with mentors** | Time boxed against mentor milestones: pricing, pilot conversion, policy packaging |

I am **not** asking for “runway to hire a team.” I need a first check so AgentGuard can run as a real business while I finish school and ship with mentor accountability. Detailed month-by-month plan: `FUND_USE_PLAN.md`.

*(Dollar amounts: committee recommends awards; Board approves — leave amount flexible unless the form requires a number; then propose a lean first-check range and show the plan scales.)*

---

## 4. What barriers have you faced getting started?

Honest barriers (edit only if personal details differ):

1. **No friends-and-family startup check.** I can build the product, but I don’t have a network that writes the first check for LLC fees, reliable hosting, and early customer ops — the gap LaunchPad describes.  
2. **Age / contracts.** At 16, many contracts, bank KYC, and Stripe accounts need a **parent/guardian**. That slows entity formation and paid pilots even when the tech works (`docs/FOUNDERS.md`).  
3. **Infrastructure limits.** Free-tier API hosting cold-starts hurt demos and pilot credibility; paid hosting is a direct use of seed funds.  
4. **Trust gap for cybersecurity.** Buyers want stability, clear Terms/Privacy/DPA, and an adult-backed company — docs exist as templates, but legal review and entity setup cost money and adult time.  
5. **Access to operators.** I have product/engineering momentum; I lack experienced early-stage mentors for pricing, pilot design, and go-to-market — which is why mentorship + grant together matters more than grant alone.

---

## Short “elevator” (if the form has a tiny box)

> AgentGuard is AI-core cybersecurity: real-time guardrails and audit logs for agent tool calls (API + SDK + dashboard). I’m 16 with a working MVP and parent co-sign. LaunchPad would be my first check for entity/ops, reliable hosting, and first pilots — with mentor milestones over six months.

---

## Community / location line (fill only after verification)

**Do not submit until `ELIGIBILITY_NOTES.md` is cleared.**

Template options (pick one true version):

- *Residency:* “I live in [city/region]. …”  
- *Serving:* “I live in [city]. AgentGuard’s free/community path and pilot outreach target [specific under-resourced or underserved builder groups] by …”  
- *If CodeBoxx confirmed out-of-area OK:* “I live in [city], outside Tampa Bay. Per [email date/contact], out-of-area founders are eligible when …”

---

## Attachments / links to have ready

- Repo / product: AgentGuard workspace README (architecture + live API)  
- `docs/QUICKSTART.md`, `docs/PILOT.md`  
- Live health: `https://agentguard-b449.onrender.com/healthz`  
- Parent/guardian contact for co-sign  
- Optional: short screen recording of evaluate → dashboard block flow
