# AgentGuard Python SDK

Guard OpenAI chat completions with [AgentGuard](https://agentguard-b449.onrender.com) before requests reach the model.

## Install

```bash
pip install -e .
```

## Usage

### `create` — drop-in guarded call

```python
from agentguard import create

# Evaluates the last user message, then calls OpenAI if allowed.
response = create(
    model="gpt-4o-mini",
    messages=[{"role": "user", "content": "Hello"}],
)

# Streaming: AgentGuard still evaluates first; the stream starts only after a pass.
stream = create(
    model="gpt-4o-mini",
    messages=[{"role": "user", "content": "Hello"}],
    stream=True,
)
for chunk in stream:
    print(chunk)
```

### `patch_openai` / `install` — monkey-patch the OpenAI client

```python
from openai import OpenAI
from agentguard import patch_openai  # or: from agentguard import install

patch_openai()  # install() is an alias for the same behavior

client = OpenAI()
# Every client.chat.completions.create goes through AgentGuard first.
response = client.chat.completions.create(
    model="gpt-4o-mini",
    messages=[{"role": "user", "content": "Hello"}],
)

# stream=True is supported after a pass (blocked requests never reach OpenAI).
stream = client.chat.completions.create(
    model="gpt-4o-mini",
    messages=[{"role": "user", "content": "Hello"}],
    stream=True,
)
```

Blocked requests raise `AgentGuardSecurityError`.

## Configuration

By default the SDK talks to `https://agentguard-b449.onrender.com`. Override with:

```bash
export AGENTGUARD_API_URL=https://your-agentguard-host
```

## Development

```bash
pip install -r requirements-dev.txt
pip install -e .
pytest
```
