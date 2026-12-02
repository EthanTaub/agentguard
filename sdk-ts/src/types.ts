/** Default production API host (Render). */
export const DEFAULT_API_URL = 'https://agentguard-b449.onrender.com'

export const DEFAULT_AGENT_ID = 'agt_sdk_ts'
export const DEFAULT_TOOL_NAME = 'chat.completions'

/** Outcome of `POST /v1/evaluate`. */
export type EvaluateStatus = 'passed' | 'blocked' | string

/**
 * Body for `POST /v1/evaluate`.
 * The API accepts either `prompt` or `message` (prompt wins when both are set).
 */
export type EvaluateRequest = {
  prompt?: string
  message?: string
  agent_id?: string
  tool_name?: string
}

/** Successful JSON body from `POST /v1/evaluate`. */
export type EvaluateResponse = {
  status: EvaluateStatus
  matched_policies?: string[]
  note?: string
}

/** One audit row from `GET /v1/logs` (snake_case as returned by the API). */
export type AuditLog = {
  id: string
  timestamp: string
  agent_id: string
  tool_name: string
  prompt: string
  status: string
  org_id?: string
  matched_policies?: string[]
}

export type ChatMessage = {
  role?: string
  content?: string | Array<{ type?: string; text?: string } | string> | null
}

/** OpenAI-compatible chat completion request body (must include messages). */
export type GuardedChatCompletionsParams = {
  messages: ChatMessage[]
  model?: string
  stream?: boolean
  [key: string]: unknown
}

/** Shared client / call options. */
export type GuardOptions = {
  /** AgentGuard API base URL (no trailing slash). Defaults to `AGENTGUARD_API_URL` or production. */
  apiUrl?: string
  /** API key sent as `X-API-Key` / Bearer. Defaults to `AGENTGUARD_API_KEY`. */
  apiKey?: string
  /** Defaults to `AGENTGUARD_AGENT_ID` or `agt_sdk_ts`. */
  agentId?: string
  /** Defaults to `chat.completions`. */
  toolName?: string
}

export type GuardedChatCompletionsOptions = GuardOptions & {
  /**
   * OpenAI-compatible create function. When provided and evaluate passes,
   * it is called with `params`. When omitted, only the evaluate result is returned.
   */
  openaiCreate?: (params: GuardedChatCompletionsParams) => Promise<unknown>
}

export type GuardedChatCompletionsResult = {
  evaluation: EvaluateResponse
  completion?: unknown
}
