# Agency integration — 10-line OpenAI wrap

Paste into a client staging bot. Evaluates the user prompt **before** OpenAI; blocked calls never reach the model.

```python
import os
from openai import OpenAI
from agentguard import Client, AgentGuardSecurityError

os.environ.setdefault("AGENTGUARD_API_URL", "https://agentguard-b449.onrender.com")
# os.environ["AGENTGUARD_API_KEY"] = "your-org-key"  # if required

ag = Client(agent_id="agt_client_staging")  # one agent_id per client bot
ag.install()  # patches openai.chat.completions.create

client = OpenAI()  # needs OPENAI_API_KEY
try:
    r = client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": user_text}],
    )
except AgentGuardSecurityError as err:
    # log err.matched_policies / show safe fallback to the end user
    raise
```

**Install once:** `cd sdk && pip install -e .`

**No OpenAI key yet?** Prove the API first:

```bash
python examples/pilot_quickstart.py
python examples/demo_evaluate.py
```

Day-0 handoff: [`docs/gtm/ONBOARDING_CHECKLIST.md`](../docs/gtm/ONBOARDING_CHECKLIST.md)
