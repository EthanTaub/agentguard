const DEFAULT_API_URL = 'https://agentguard-b449.onrender.com'

/** Base API host with no trailing slash. */
export function getApiBaseUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_API_URL?.trim() ||
    process.env.NEXT_PUBLIC_AGENTGUARD_API_URL?.trim() ||
    DEFAULT_API_URL
  return raw.replace(/\/+$/, '')
}

/** @deprecated Prefer getApiBaseUrl(); kept for Settings and existing imports. */
export const API_BASE_URL = getApiBaseUrl()

/** Build an absolute API path, e.g. `/v1/logs`. */
export function apiUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`
  return `${getApiBaseUrl()}${normalized}`
}

/** Optional auth headers when `NEXT_PUBLIC_AGENTGUARD_API_KEY` is set. */
export function apiHeaders(init?: HeadersInit): Headers {
  const headers = new Headers(init)
  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json')
  }
  const apiKey = process.env.NEXT_PUBLIC_AGENTGUARD_API_KEY?.trim()
  if (apiKey) {
    if (!headers.has('X-API-Key')) {
      headers.set('X-API-Key', apiKey)
    }
    if (!headers.has('Authorization')) {
      headers.set('Authorization', `Bearer ${apiKey}`)
    }
  }
  return headers
}

export const POLICIES_API_URL = apiUrl('/v1/policies')
export const LOGS_API_URL = apiUrl('/v1/logs')

export type PolicyMode = 'Enforce' | 'Monitor'

export type Policy = {
  id: string
  name: string
  scope: string
  mode: PolicyMode
  keywords?: string[]
}

function normalizeMode(value: unknown): PolicyMode {
  const raw = String(value ?? '').toLowerCase()
  return raw === 'monitor' ? 'Monitor' : 'Enforce'
}

function normalizePolicy(raw: Record<string, unknown>, index: number): Policy {
  const keywords = Array.isArray(raw.keywords)
    ? raw.keywords.map((k) => String(k)).filter(Boolean)
    : undefined
  return {
    id: String(raw.id ?? raw.ID ?? `pol_${index}`),
    name: String(raw.name ?? raw.Name ?? `policy-${index}`),
    scope: String(raw.scope ?? raw.Scope ?? '*'),
    mode: normalizeMode(raw.mode ?? raw.Mode),
    keywords,
  }
}

/** Parse a GET /v1/policies payload into Policy[]. */
export function parsePolicies(data: unknown): Policy[] {
  const list = Array.isArray(data)
    ? data
    : Array.isArray((data as { policies?: unknown })?.policies)
      ? (data as { policies: unknown[] }).policies
      : Array.isArray((data as { data?: unknown })?.data)
        ? (data as { data: unknown[] }).data
        : []

  return list.map((item, index) =>
    normalizePolicy((item ?? {}) as Record<string, unknown>, index),
  )
}

export async function fetchPolicies(signal?: AbortSignal): Promise<Policy[]> {
  const response = await fetch(apiUrl('/v1/policies'), {
    signal,
    headers: apiHeaders(),
  })
  if (!response.ok) {
    throw new Error(`Failed to load policies (${response.status})`)
  }
  return parsePolicies(await response.json())
}
