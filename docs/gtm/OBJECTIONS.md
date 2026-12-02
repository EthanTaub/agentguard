# Objection handling

Short replies. Acknowledge → reframe → one proof or ask. Don’t argue age or price into the ground.

---

## “Too early / we’re not ready”

**Hear:** Timing, not rejection of the problem.

> Totally fair. Most teams only feel this when a client asks for an audit trail or a bot goes off-script. I’ll leave the repo and API link — when you have a chatbot build in flight, a 2-week pilot on staging is low lift. Want me to nudge you in [month], or only if you reply?

**Pipeline:** `nurture` · `next_action` = date they named · stop email cadence.

---

## “We built our own” / “we just use prompt guardrails”

**Hear:** Pride in DIY or underestimating runtime enforcement.

> Makes sense — prompt instructions cover a lot. AgentGuard isn’t replacing your prompts; it’s a choke point *before* the model plus a log you can show a client. Quick test: send one jailbreak and one secret-shaped string through your current path and through `/v1/evaluate`. If your layer already blocks and logs both cleanly, you don’t need us. Want that side-by-side in 15 minutes?

**If they have a real internal platform:** congratulate, ask if SMB clients still need a lighter option — then exit politely.

---

## “Security concerns” / “can we trust a small MVP?”

**Hear:** Data handling, maturity, liability.

> Right question. Pilot on **staging**, one bot, no production secrets. You keep ownership of agent behavior — we evaluate and log against policies; we don’t claim zero unsafe actions. Privacy/Terms/DPA drafts are in the repo (`docs/legal/`). Happy to walk data flow: prompt text → evaluate → allow/deny → audit row. What would your security or delivery lead need to see to green-light a staging pilot?

**Do:** offer DPA template, staging-only, limited retention.  
**Don’t:** invent SOC2, SLA uptime, or “enterprise-grade” claims.

---

## “You’re 16” / founder age

**Hear:** Contract risk and “is this real?”

> I’m a student founder — product is real: open-source repo, live evaluate API, dashboard. For contracts and billing, a parent/guardian or our entity co-signs as needed so you’re not stuck on a minor’s signature. Judge the tool on a staging pilot (blocks + audit log in two weeks), not my age. If counsel needs an adult on the order form, we do that up front.

**Do:** point at working demo + `FOUNDERS.md` reality (adult KYC/signatory).  
**Don’t:** joke it away or over-explain school schedule.

---

## “Free tier sleeps” / Render cold starts / reliability

**Hear:** Latency and “will this work in a client demo?”

> Honest: the free hosted API can cold-start, so first request after idle can be slow. For a client-facing pilot we either warm it, use a paid instance, or you run the evaluate service where you already host. The SDK/API contract stays the same. For the call I’ll hit a warm path so you see the block, not the spin-up. Does staging with occasional cold start kill the pilot, or is paid hosting fine if the pilot works?

**Pipeline note:** if this is a blocker, next_action = “paid hosting quote” or “self-host instructions.”

---

## “Price” / “$49/mo is a lot” / “we need it free”

**Hear:** Agency margin or early exploration.

> Pilot is free for two weeks on one bot so you can see signal before any subscription. After that, Pro is aimed at teams that want API keys and longer log retention — about **$49/mo**, not an enterprise firewall quote. If you only need it on one client project, treat it as a pass-through line item. If price is the only issue after a good pilot, tell me what number works for an agency seat and I’ll note it — I won’t invent a discount on the call without a real pilot result.

**Do:** lead with $0 pilot → proof → Pro. Business = custom later.  
**Don’t:** instantly slash price or apologize for charging.

---

## Quick table

| Objection | One-liner |
|-----------|-----------|
| Too early | Leave link; calendar nudge; stop cadence |
| Built our own | Choke point + client-visible log; A/B their path |
| Security | Staging-only; legal drafts; walk data flow |
| Age (16) | Adult/entity on contracts; judge the demo |
| Free tier sleep | Cold start honesty; warm/paid/self-host |
| Price | Free pilot first; Pro as pass-through; no panic discount |
