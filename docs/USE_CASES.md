# AgentGuard use cases

Who AgentGuard is for, what problem it solves in their world, and how to talk about a pilot without overselling the MVP.

## The shared problem

Teams ship AI agents and chatbots that call OpenAI-style APIs with little runtime oversight. Jailbreak-style prompts, secret-shaped text, and out-of-scope instructions slip into production chats. Security reviews ask “what did the agent try to do?” — and the answer is often a scrap of application logs or nothing at all.

AgentGuard adds a **pre-model evaluate step**, a **block/allow decision**, and an **audit trail** reviewers can open in a console.

---

## 1. AI / chatbot agencies

**Who:** Shops building GPT assistants, RAG bots, and WhatsApp/web chat for SMB clients — often on fixed timelines and fixed price.

**Pain**

- Clients ask for “guardrails” and monitoring; building that per project eats margin  
- Reselling or white-labeling bots without a shared security story feels fragile  
- When something weird happens in a client bot, there’s no clean deny log to show

**How AgentGuard fits**

| Need | AgentGuard move |
|------|-----------------|
| Fast attach to OpenAI builds | `pip install` + `patch_openai()` on existing `chat.completions` code |
| Something demoable in kickoff | Jailbreak-style prompt blocks in minutes ([`QUICKSTART.md`](QUICKSTART.md)) |
| Client-facing accountability | Dashboard audit log: who/what was blocked, which policy matched |
| Upsell without custom platform work | Middleware + console as a line item on SMB bot delivery |

**Pilot angle:** One staging bot, shared default policies (injection / secrets-style keywords) + 1–2 client-specific rules, 2-week window, weekly allow/deny summary. Template: [`PILOT.md`](PILOT.md).

**Messaging that lands**

- “Drop-in evaluate before the model call — not a six-month platform project.”  
- “Your reviewers see blocks in a console; you don’t invent observability per client.”  
- Honest limit: keyword/scope MVP today; richer packs on the product path ([`ARCHITECTURE.md`](ARCHITECTURE.md)).

Agency lead list (ops, not product): [`outreach/agencies.md`](outreach/agencies.md)

---

## 2. SMB product & ops teams

**Who:** Companies adding a support bot, internal Q&A agent, or sales assistant without a dedicated AI security team.

**Pain**

- Fear of prompt injection and data leakage into tickets or Slack  
- Compliance / leadership asks for a paper trail; engineering has ad-hoc logs  
- Buying an enterprise “AI firewall” is overkill for one or two agents

**How AgentGuard fits**

| Need | AgentGuard move |
|------|-----------------|
| Low lift | Point SDK at live or self-hosted API; no OpenAI key needed for `evaluate()` smoke tests |
| Staging first | Enforce on staging, Monitor mode while tuning noise |
| Retention story | Free → Pro path for longer logs ([pricing in dashboard](../dashboard/app/pricing/page.tsx), [`BILLING.md`](BILLING.md)) |
| Procurement later | Business / DPA path after a successful pilot ([`legal/DPA.md`](legal/DPA.md)) |

**Pilot angle:** Cap evaluate volume, agree false-positive sample rate, wrap with go/no-go on Pro. Keep production secrets out until counsel is comfortable ([`legal/PRIVACY.md`](legal/PRIVACY.md)).

**Messaging that lands**

- “Runtime guardrails for the agents you already have.”  
- “Audit trail for leadership without standing up a SOC product.”  
- Clear non-claim: AgentGuard does not guarantee zero unsafe actions — you retain oversight ([`legal/TERMS.md`](legal/TERMS.md)).

---

## 3. Internal platform / agent builders

**Who:** Engineers wiring tool-calling agents for employees (ops, finance, support) where a bad tool call is expensive.

**Pain**

- Need a choke point in front of model calls across a few services  
- Want org-scoped API keys and policy CRUD without rewriting the agent framework  
- Need webhooks into Slack/Pager-style flows when something is blocked

**How AgentGuard fits**

| Need | AgentGuard move |
|------|-----------------|
| Central evaluate | `POST /v1/evaluate` from any language; Python SDK where OpenAI is used |
| Org isolation | Per-org API keys ([`../api/README.md`](../api/README.md)) |
| Alerting | `WEBHOOK_URL` on blocked evaluates |
| Visibility | Console for on-call / trust & safety reviewers |

**Pilot angle:** One internal agent ID, enforce on high-severity policies only, webhook into an existing channel, review matched_policies weekly.

---

## What AgentGuard is *not* (yet)

Say this out loud in sales conversations — it builds trust:

- Not a full LLM firewall / prompt firewall appliance  
- Not model-output red-teaming or continuous adversarial testing  
- Not SSO, per-seat RBAC, or a signed enterprise MSA out of the box  
- Not a promise that blocked keywords equal complete safety  

It **is** a working evaluate → audit → console loop you can install and demo end-to-end.

---

## Suggested discovery questions

1. How many agents or bots would sit behind a guardrail in the first 30 days?  
2. Do you need **block** (Enforce) or **flag** (Monitor) first?  
3. Who reviews denials — eng, security, or the agency’s CS lead?  
4. Staging only, or is production data in scope? (Drives DPA / Privacy conversation.)  
5. Success metric: coverage %, true-positive blocks, or latency? (Bake into [`PILOT.md`](PILOT.md).)

---

## Related

| Doc | Use |
|-----|-----|
| [`PILOT.md`](PILOT.md) | One-page pilot offer |
| [`QUICKSTART.md`](QUICKSTART.md) | Live demo script |
| [`ARCHITECTURE.md`](ARCHITECTURE.md) | Technical depth for champions |
| [`landing.md`](landing.md) | Marketing site copy outline |
| [`BILLING.md`](BILLING.md) | Free / Pro / Business wiring |
