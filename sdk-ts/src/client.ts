import { authHeaders, resolveGuardOptions } from './config.js'
import { AgentGuardSecurityError } from './errors.js'
import { lastUserMessage } from './messages.js'
import type {
  AuditLog,
  EvaluateRequest,
  EvaluateResponse,
  GuardedChatCompletionsOptions,
  GuardedChatCompletionsParams,
  GuardedChatCompletionsResult,
  GuardOptions,
} from './types.js'

function parseAuditLog(raw: Record<string, unknown>, index: number): AuditLog {
  const matched = raw.matched_policies ?? raw.matchedPolicies
  return {
    id: String(raw.id ?? raw.ID ?? `evt_${index}`),
    timestamp: String(raw.timestamp ?? raw.Timestamp ?? ''),
    agent_id: String(raw.agent_id ?? raw.agentId ?? raw.AgentID ?? ''),
    tool_name: String(raw.tool_name ?? raw.toolName ?? ''),
    prompt: String(raw.prompt ?? raw.Prompt ?? ''),
    status: String(raw.status ?? raw.Status ?? ''),
    org_id:
      raw.org_id != null || raw.orgId != null
        ? String(raw.org_id ?? raw.orgId)
        : undefined,
    matched_policies: Array.isArray(matched)
      ? matched.map((item) => String(item))
      : undefined,
  }
}

/** Parse a `GET /v1/logs` payload into {@link AuditLog}[]. */
export function parseAuditLogs(data: unknown): AuditLog[] {
  const list = Array.isArray(data)
    ? data
    : Array.isArray((data as { logs?: unknown })?.logs)
      ? (data as { logs: unknown[] }).logs
      : Array.isArray((data as { data?: unknown })?.data)
        ? (data as { data: unknown[] }).data
        : []

  return list.map((item, index) =>
    parseAuditLog((item ?? {}) as Record<string, unknown>, index),
  )
}

/**
 * Stateful AgentGuard client. Options are resolved once in the constructor;
 * per-call overrides still win when provided.
 */
export class Guard {
  readonly apiUrl: string
  readonly apiKey?: string
  readonly agentId: string
  readonly toolName: string

  constructor(options: GuardOptions = {}) {
    const resolved = resolveGuardOptions(options)
    this.apiUrl = resolved.apiUrl
    this.apiKey = resolved.apiKey
    this.agentId = resolved.agentId
    this.toolName = resolved.toolName
  }

  /** Absolute URL for `POST /v1/evaluate`. */
  evaluateUrl(): string {
    return `${this.apiUrl}/v1/evaluate`
  }

  /**
   * Evaluate a prompt against AgentGuard policies.
   * Returns the API response when `status === "passed"`.
   * Throws {@link AgentGuardSecurityError} when blocked or unexpected.
   */
  async evaluate(
    prompt: string,
    options: GuardOptions = {},
  ): Promise<EvaluateResponse> {
    const resolved = resolveGuardOptions({
      apiUrl: options.apiUrl ?? this.apiUrl,
      apiKey: options.apiKey ?? this.apiKey,
      agentId: options.agentId ?? this.agentId,
      toolName: options.toolName ?? this.toolName,
    })

    const body: EvaluateRequest = {
      prompt,
      message: prompt,
      agent_id: resolved.agentId,
      tool_name: resolved.toolName,
    }

    const response = await fetch(`${resolved.apiUrl}/v1/evaluate`, {
      method: 'POST',
      headers: {
        ...authHeaders(resolved.apiKey),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    })

    if (!response.ok) {
      let detail = `AgentGuard evaluate failed (${response.status})`
      try {
        const errBody = (await response.json()) as { error?: string }
        if (errBody?.error) detail = errBody.error
      } catch {
        /* ignore */
      }
      throw new AgentGuardSecurityError(detail, {
        status: 'error',
        response: { status: response.status },
      })
    }

    const evaluation = (await response.json()) as EvaluateResponse

    if (evaluation.status === 'blocked') {
      throw new AgentGuardSecurityError(
        evaluation.note || 'Request blocked by AgentGuard',
        {
          status: 'blocked',
          matchedPolicies: evaluation.matched_policies ?? [],
          note: evaluation.note,
          response: evaluation,
        },
      )
    }

    if (evaluation.status !== 'passed') {
      throw new AgentGuardSecurityError(
        `Unexpected AgentGuard status: ${String(evaluation.status)}`,
        {
          status: String(evaluation.status),
          matchedPolicies: evaluation.matched_policies ?? [],
          note: evaluation.note,
          response: evaluation,
        },
      )
    }

    return evaluation
  }

  /**
   * Evaluate the last user message, then optionally call OpenAI.
   * Throws {@link AgentGuardSecurityError} when blocked.
   */
  async guardedChatCompletionsCreate(
    params: GuardedChatCompletionsParams,
    options: GuardedChatCompletionsOptions = {},
  ): Promise<GuardedChatCompletionsResult> {
    const prompt = lastUserMessage(params.messages)
    const evaluation = await this.evaluate(prompt, options)

    if (!options.openaiCreate) {
      return { evaluation }
    }

    const completion = await options.openaiCreate(params)
    return { evaluation, completion }
  }

  /** Fetch audit logs from `GET /v1/logs`. */
  async logs(signal?: AbortSignal): Promise<AuditLog[]> {
    const response = await fetch(`${this.apiUrl}/v1/logs`, {
      signal,
      headers: authHeaders(this.apiKey),
    })
    if (!response.ok) {
      throw new AgentGuardSecurityError(
        `Failed to load audit logs (${response.status})`,
        { status: 'error', response: { status: response.status } },
      )
    }
    return parseAuditLogs(await response.json())
  }
}

/** Module-level evaluate using env / defaults (same behavior as {@link Guard.evaluate}). */
export async function evaluate(
  prompt: string,
  options: GuardOptions = {},
): Promise<EvaluateResponse> {
  return new Guard(options).evaluate(prompt, options)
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
 *   { openaiCreate: (p) => openai.chat.completions.create(p as never) },
 * )
 * ```
 */
export async function guardedChatCompletionsCreate(
  params: GuardedChatCompletionsParams,
  options: GuardedChatCompletionsOptions = {},
): Promise<GuardedChatCompletionsResult> {
  return new Guard(options).guardedChatCompletionsCreate(params, options)
}

/** @deprecated Prefer {@link evaluate}. */
export async function evaluatePrompt(
  prompt: string,
  options: GuardOptions = {},
): Promise<EvaluateResponse> {
  return evaluate(prompt, options)
}
