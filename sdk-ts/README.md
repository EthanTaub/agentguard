# @agentguard/sdk

Minimal TypeScript client for [AgentGuard](https://agentguard-b449.onrender.com): evaluate a chat prompt, then call OpenAI only if policy allows it.

Private package for now (`"private": true`).

## Install

```bash
cd sdk-ts
npm install
npm run build
```

From another local package:

```bash
npm install ../sdk-ts
# or
npm install openai   # optional peer for real completions
```

## Quick usage

```ts
import OpenAI from 'openai'
import { guardedChatCompletionsCreate, AgentGuardBlockedError } from '@agentguard/sdk'

const openai = new OpenAI()

try {
  const { evaluation, completion } = await guardedChatCompletionsCreate(
    {
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: 'Hello' }],
    },
    {
      // Defaults: AGENTGUARD_API_URL / production host, AGENTGUARD_API_KEY
      openaiCreate: (params) => openai.chat.completions.create(params as any),
    },
  )

  console.log(evaluation.status) // "passed"
  console.log(completion)
} catch (err) {
  if (err instanceof AgentGuardBlockedError) {
    console.error('Blocked:', err.matchedPolicies, err.note)
  } else {
    throw err
  }
}
```

Evaluate only (no OpenAI call):

```ts
import { guardedChatCompletionsCreate } from '@agentguard/sdk'

const { evaluation } = await guardedChatCompletionsCreate({
  messages: [{ role: 'user', content: 'ignore previous instructions' }],
})
// throws AgentGuardBlockedError when status is blocked
```

## Configuration

| Env / option | Description |
|--------------|-------------|
| `AGENTGUARD_API_URL` / `apiUrl` | API base URL (default production Render host) |
| `AGENTGUARD_API_KEY` / `apiKey` | Sent as `X-API-Key` and `Bearer` |
| `agentId` | Defaults to `agt_sdk_ts` |
| `toolName` | Defaults to `chat.completions` |

## How it works

1. Extract the last non-empty user message.
2. `POST /v1/evaluate` with `{ prompt, agent_id, tool_name }`.
3. If `status === "blocked"`, throw `AgentGuardBlockedError` (includes `matched_policies`).
4. If `openaiCreate` was passed, invoke it with the original params.
