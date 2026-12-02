import {
  DEFAULT_AGENT_ID,
  DEFAULT_API_URL,
  DEFAULT_TOOL_NAME,
  type GuardOptions,
} from './types.js'

function env(name: string): string | undefined {
  if (typeof process === 'undefined' || !process.env) return undefined
  const value = process.env[name]
  return typeof value === 'string' ? value.trim() || undefined : undefined
}

export function resolveApiBase(apiUrl?: string): string {
  const raw = apiUrl?.trim() || env('AGENTGUARD_API_URL') || DEFAULT_API_URL
  return raw.replace(/\/+$/, '')
}

export function resolveApiKey(apiKey?: string): string | undefined {
  return apiKey?.trim() || env('AGENTGUARD_API_KEY') || undefined
}

export function resolveAgentId(agentId?: string): string {
  return agentId?.trim() || env('AGENTGUARD_AGENT_ID') || DEFAULT_AGENT_ID
}

export function resolveToolName(toolName?: string): string {
  return toolName?.trim() || DEFAULT_TOOL_NAME
}

export function resolveGuardOptions(options: GuardOptions = {}): {
  apiUrl: string
  apiKey?: string
  agentId: string
  toolName: string
} {
  return {
    apiUrl: resolveApiBase(options.apiUrl),
    apiKey: resolveApiKey(options.apiKey),
    agentId: resolveAgentId(options.agentId),
    toolName: resolveToolName(options.toolName),
  }
}

export function authHeaders(apiKey?: string): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
  }
  const key = resolveApiKey(apiKey)
  if (key) {
    headers['X-API-Key'] = key
    headers.Authorization = `Bearer ${key}`
  }
  return headers
}
