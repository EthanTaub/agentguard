# AgentGuard — ~2-minute video script (Kenzi Wang Scholarship)

**Target length:** ~2:00 · **Word count:** ~300  
**Tone:** Clear, honest, teen founder — not a pitch-deck voice  
**Tip:** Record screen + face-cam if you can. Show the terminal block and the dashboard log. Add English subtitles (Kenzi accepts any language + English subs).

---

## Spoken script

Hey — I’m Ethan Taub. I’m 16, and I built AgentGuard.

AI agents are everywhere now. People wire them up to tools and OpenAI calls, and then hope nothing weird happens. But agents follow instructions. If someone jailbreaks the prompt or asks for something unsafe, the agent can do damage before a human ever sees it. That’s the problem I care about: cybersecurity for AI agents, not just chatbots.

So I shipped a real stack, not a slide deck.

AgentGuard has three parts. There’s a Go API that evaluates prompts — you POST to `/v1/evaluate` and it decides allow or block. There’s a Python SDK — you can call `evaluate` directly, or wrap OpenAI with `patch_openai` so every chat completion gets checked first. And there’s a Next.js dashboard that shows audit logs and policies, so you can see what got blocked.

The API is live on Render right now. I’ll show a quick demo: install the SDK, run a benign prompt — it passes. Then a jailbreak-style prompt — it raises a security error and never hits the model. Then you pull `/v1/logs` or open the dashboard and see the blocked event.

It’s still an MVP. Policies are keyword and scope rules, auth is optional and simple, and the free hosting cold-starts sometimes. I’m not pretending it’s enterprise security yet. But the loop works: evaluate, block, log, review — in under ten minutes if you follow the quickstart.

I’m applying for the Kenzi Wang Scholarship so I can keep building this for real — better hosting, wider model and tool support, cleaner policy packs, and actual pilot conversations with teams running agents in staging.

GitHub is EthanTaub/agentguard. Live API is on Render. Thanks for watching — happy to show more in office hours if I get in.

---

## On-screen beats (optional)

| Time | Visual |
|------|--------|
| 0:00–0:20 | Face + one-line: “AgentGuard — guardrails for AI agents” |
| 0:20–0:50 | Architecture sketch or README mermaid (API / SDK / dashboard) |
| 0:50–1:30 | Terminal: `python examples/python_basic.py` → pass + block |
| 1:30–1:45 | Browser or curl: `/v1/logs` or dashboard Audit Log |
| 1:45–2:00 | GitHub + live API URL on screen; closing ask |

## Recording checklist

- [ ] Under ~2:10 (trim fillers if over)  
- [ ] English subtitles burned in or uploaded  
- [ ] GitHub URL + live API URL visible or spoken clearly  
- [ ] No fake customer logos or invented metrics  
- [ ] Upload somewhere shareable (unlisted YouTube / Loom / Drive) for the form  
