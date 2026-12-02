# AgentGuard examples

| File | Role |
|------|------|
| `pilot_quickstart.py` | **Day-0:** pass + block → first blocked log (< 10 min, stdlib only) |
| `demo_evaluate.py` | Multi-case defensive demo (pass + injection + scoped tools) |
| `agency_integration.md` | 10-line OpenAI wrap for agencies to paste into client bots |
| `python_basic.py` | Minimal SDK pass + block |
| `curl_evaluate.sh` | API-only health / pass / block / logs |
| `attack_prompts.md` | Catalog of labeled fixtures for demos / pilots |
| `policies_starter_pack.json` | Recommended first policy pack for agencies |
| `agency_pitch_one_pager.md` | One-pager for agency partners |

## Day-0: first blocked event

```bash
# Live API (default URL inside the script) — no pip install
python examples/pilot_quickstart.py

# If the API enforces keys (PowerShell):
#   $env:AGENTGUARD_API_KEY="your-key"
# bash:
#   export AGENTGUARD_API_KEY=your-key
```

Success = exit `0` with an **OK BLOCKED** line. Then confirm `GET /v1/logs`.

Partner handoff kit: [`docs/gtm/ONBOARDING_CHECKLIST.md`](../docs/gtm/ONBOARDING_CHECKLIST.md).

## Run the multi-case demo

```bash
# Live API (default URL inside the script)
python examples/demo_evaluate.py

# Local API
# PowerShell:
#   $env:AGENTGUARD_API_URL="http://localhost:8080"
# bash:
#   export AGENTGUARD_API_URL=http://localhost:8080
python examples/demo_evaluate.py

# If the API enforces keys:
#   $env:AGENTGUARD_API_KEY="your-key"
```

No OpenAI key required. Exit `0` if every case matches its expected `passed` / `blocked` status.

## Wrap OpenAI in a client project

See [`agency_integration.md`](agency_integration.md).
