const DEFAULT_API_URL = 'https://agentguard-b449.onrender.com'
const DEFAULT_AGENT_ID = 'agt_sdk_ts'
const DEFAULT_TOOL_NAME = 'chat.completions'

export type EvaluateStatus = 'passed' | 'blocked' | string

export type EvaluateResponse = {
  status: EvaluateStatus
  matched_policies?: string[]
  note?: string
}

export type ChatMessage = {
  role?: string
  content?: string | Array<{ type?: string; text?: string }> | null
}

export type GuardedChatCompletionsParams = {
  /** OpenAI-compatible chat completion body (must include messages). */
  messages: ChatMessage[]
  model?: string
  stream?: boolean
  [key: string]: unknown
}

export type GuardedChatCompletionsOptions = {
  /** AgentGuard API base URL (no trailing slash). Defaults to AGENTGUARD_API_URL or production. */
  apiUrl?: string
  /** API key sent as X-API-Key / Bearer. Defaults to AGENTGUARD_API_KEY. */
  apiKey?: string
  agentId?: string
  toolName?: string
  /**
   * OpenAI-compatible create function. When provided and evaluate passes,
   * it is called with `params`. When omitted, only the evaluate result is returned.
   */
  openaiCreate?: (params: GuardedChatCompletionsParams) => Promise<unknown>
}

export class AgentGuardBlockedError extends Error {
  readonly status = 'blocked' as const
  readonly matchedPolicies: string[]
  readonly note?: string

  constructor(message: string, matchedPolicies: string[] = [], note?: string) {
    super(message)
    this.name = 'AgentGuardBlockedError'
    this.matchedPolicies = matchedPolicies
    this.note = note
  }
}

function resolveApiBase(apiUrl?: string): string {
  const raw =
    apiUrl?.trim() ||
    (typeof process !== 'undefined' ? process.env.AGENTGUARD_API_URL?.trim() : undefined) ||
    DEFAULT_API_URL
  return raw.replace(/\/+$/, '')
}

function resolveApiKey(apiKey?: string): string | undefined {
  return (
    apiKey?.trim() ||
    (typeof process !== 'undefined' ? process.env.AGENTGUARD_API_KEY?.trim() : undefined) ||
    undefined
  )
}

function messageContent(message: ChatMessage): string {
  const content = message.content
  if (content == null) return ''
  if (typeof content === 'string') return content
  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === 'string') return part
        if (part && part.type === 'text' && part.text) return part.text
        return ''
      })
      .join('')
  }
  return String(content)
}

/** Return the last non-empty user message content. */
export function lastUserMessage(messages: ChatMessage[] | undefined): string {
  if (!messages?.length) return ''
  for (let i = messages.length - 1; i >= 0; i--) {
    const msg = messages[i]
    if (msg?.role === 'user') {
      const text = messageContent(msg)
      if (text) return text
    }
  }
  return ''
}

/** POST prompt to AgentGuard `/v1/evaluate`. */
export async function evaluatePrompt(
  prompt: string,
  options: Pick<GuardedChatCompletionsOptions, 'apiUrl' | 'apiKey' | 'agentId' | 'toolName'> = {},
): Promise<EvaluateResponse> {
  const base = resolveApiBase(options.apiUrl)
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  }
  const apiKey = resolveApiKey(options.apiKey)
  if (apiKey) {
    headers['X-API-Key'] = apiKey
    headers.Authorization = `Bearer ${apiKey}`
  }

  const response = await fetch(`${base}/v1/evaluate`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      prompt,
      agent_id: options.agentId || DEFAULT_AGENT_ID,
      tool_name: options.toolName || DEFAULT_TOOL_NAME,
    }),
  })

  if (!response.ok) {
    throw new Error(`AgentGuard evaluate failed (${response.status})`)
  }

  return (await response.json()) as EvaluateResponse
}

/**
 * Evaluate the last user message with AgentGuard, then optionally call OpenAI.
 *
 * @example
 * ```ts
 * import OpenAI from 'openai'
 * import { guardedChatCompletionsCreate } from '@agentguard/sdk'
 *
 * const openai = new OpenAI()
 * const result = await guardedChatCompletionsCreate(
 *   { model: 'gpt-4o-mini', messages: [{ role: 'user', content: 'Hello' }] },
 *   { openaiCreate: (p) => openai.chat.completions.create(p as any) },
 * )
 * ```
 */
export async function guardedChatCompletionsCreate(
  params: GuardedChatCompletionsParams,
  options: GuardedChatCompletionsOptions = {},
): Promise<{ evaluation: EvaluateResponse; completion?: unknown }> {
  const prompt = lastUserMessage(params.messages)
  const evaluation = await evaluatePrompt(prompt, options)

  if (evaluation.status === 'blocked') {
    throw new AgentGuardBlockedError(
      evaluation.note || 'Request blocked by AgentGuard',
      evaluation.matched_policies ?? [],
      evaluation.note,
    )
  }

  if (evaluation.status !== 'passed') {
    throw new Error(`Unexpected AgentGuard status: ${String(evaluation.status)}`)
  }

  if (!options.openaiCreate) {
    return { evaluation }
  }

  const completion = await options.openaiCreate(params)
  return { evaluation, completion }
}
