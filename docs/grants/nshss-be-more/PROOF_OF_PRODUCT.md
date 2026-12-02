# AgentGuard — Proof of Product Pack  
## NSHSS Be More Grant 2026

Attach or link the items below under application requirement: *Proof of product, project, service concept…* ([Be More Grant 2026](https://www.nshss.org/scholarships/s/be-more-grant-2026/)).

---

## Primary links (attach as URLs / PDF one-pager)

| Artifact | URL / path | Notes |
|----------|------------|--------|
| GitHub repository | https://github.com/EthanTaub/agentguard | Public monorepo: `api/`, `sdk/`, `sdk-ts/`, `dashboard/`, `docs/`, CI |
| Live evaluation API | https://agentguard-b449.onrender.com | Root returns `AgentGuard API`; health: `/healthz` |
| Health check | https://agentguard-b449.onrender.com/healthz | Expect `{"status":"ok"}` (cold start: wait 30–60s, retry) |
| Quickstart docs | `docs/QUICKSTART.md` in repo | Install → evaluate → blocked event in &lt;10 minutes |
| Threat model | `api/SECURITY.md` | Shows serious security product thinking |
| Pilot offer | `docs/PILOT.md` | Commercial path evidence |

---

## Screenshots checklist (capture before submit)

Take fresh PNGs; blur any real API keys. Prefer light, readable UI; include browser chrome only if it clarifies the URL.

- [ ] **API health** — browser or terminal showing `/healthz` → `{"status":"ok"}`
- [ ] **Evaluate allow** — curl/SDK output for a benign prompt (`passed` / allow status)
- [ ] **Evaluate block** — jailbreak-style prompt → `AgentGuardSecurityError` / blocked status with matched policy if shown
- [ ] **Audit log UI** — dashboard Audit Log page with at least one blocked + one allowed row
- [ ] **Policies / settings** — dashboard policies or settings page (workspace / API key gate OK if demo key used)
- [ ] **Pricing page** — Free / Pro / Business tiers (productization signal)
- [ ] **Repo README** — GitHub landing with badges and architecture diagram
- [ ] **Architecture** — mermaid/diagram from README (export or screenshot)
- [ ] **CI green** — GitHub Actions latest successful run (optional but strong)
- [ ] **Founder + product** — one photo of Ethan at laptop with AgentGuard UI visible (optional community-involvement adjacent)

Suggested folder (local, not necessarily in git): `docs/grants/nshss-be-more/assets/screenshots/`

---

## Demo video outline (2–3 minutes)

**Filename suggestion:** `AgentGuard-BeMore-2026-demo.mp4`  
**Goal:** judges/reviewers can verify a working product without cloning.

| Time | Section | On screen | Script beats |
|------|---------|-----------|--------------|
| 0:00–0:20 | Hook | Title card: AgentGuard + Ethan Taub, 16 | “AI agents need seatbelts. AgentGuard evaluates prompts, blocks risky ones, and logs everything.” |
| 0:20–0:45 | Problem | Simple slide or terminal | Unchecked agents → secrets, jailbreaks, no audit trail for small teams |
| 0:45–1:20 | Live API | Browser `/healthz` + curl or Python `evaluate` | Benign prompt passes; jailbreak blocked |
| 1:20–1:55 | Dashboard | Audit Log + policy glimpse | Show the block appearing in the UI |
| 1:55–2:20 | Stack | Repo tree or architecture diagram | Go API, Python SDK, Next.js dashboard, CI, Render |
| 2:20–2:45 | Traction & ask | Pricing + pilot one-pager glance | MVP live; grant → paid hosting, pilots, Shark Tank demo polish |
| 2:45–3:00 | Close | GitHub + live URL on screen | Thank NSHSS; invite verification via links |

**Recording tips:** warm the Render instance before recording; use a large font terminal; no secrets in env panes; add captions if possible.

---

## Optional / strongly recommended extras

| Item | Status idea |
|------|-------------|
| Community involvement media | Club talk, school STEM fair, blog, LinkedIn post, or mentoring peers on agent safety — photos/video per application “optional but strongly recommended” |
| Testimonials | Short quote from a teacher, mentor, or early tester who ran the quickstart |
| Patent/trademark | Not required for MVP; skip unless filed |
| Nonprofit 501(c)(3) | N/A — for-profit product path |

---

## Pre-submit verification commands

```powershell
Invoke-RestMethod https://agentguard-b449.onrender.com/healthz
```

```bash
curl -sS https://agentguard-b449.onrender.com/healthz
# {"status":"ok"}
```

If cold: wait ~60s and retry once before capturing screenshots for the packet.
