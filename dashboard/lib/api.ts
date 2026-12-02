const DEFAULT_API_URL = 'https://agentguard-b449.onrender.com'

/** localStorage key for the browser-stored API credential (MVP auth). */
export const API_KEY_STORAGE_KEY = 'agentguard_api_key'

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

export function hasEnvApiKey(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_AGENTGUARD_API_KEY?.trim())
}

/** Read API key from localStorage (browser only). */
export function getStoredApiKey(): string {
  if (typeof window === 'undefined') return ''
  try {
    return window.localStorage.getItem(API_KEY_STORAGE_KEY)?.trim() || ''
  } catch {
    return ''
  }
}

export function setStoredApiKey(key: string): void {
  if (typeof window === 'undefined') return
  const value = key.trim()
  if (!value) {
    clearStoredApiKey()
    return
  }
  try {
    window.localStorage.setItem(API_KEY_STORAGE_KEY, value)
  } catch {
    // Ignore quota / private mode failures; requests will simply lack the key.
  }
}

export function clearStoredApiKey(): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.removeItem(API_KEY_STORAGE_KEY)
  } catch {
    // ignore
  }
}

/**
 * Resolve the API key: env first, then localStorage.
 * Prefer env for deployed dashboards; localStorage for interactive MVP login.
 */
export function getApiKey(): string {
  const fromEnv = process.env.NEXT_PUBLIC_AGENTGUARD_API_KEY?.trim()
  if (fromEnv) return fromEnv
  return getStoredApiKey()
}

/** Auth headers: env key, else localStorage key. */
export function apiHeaders(init?: HeadersInit): Headers {
  const headers = new Headers(init)
  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json')
  }
  const apiKey = getApiKey()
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
export const STATS_API_URL = apiUrl('/v1/stats')
export const METRICS_API_URL = apiUrl('/metrics')
export const DOCS_QUICKSTART_URL =
  'https://github.com/EthanTaub/agentguard/blob/main/docs/QUICKSTART.md'
export const DOCS_API_URL =
  'https://github.com/EthanTaub/agentguard/blob/main/api/README.md'

export type PolicyMode = 'Enforce' | 'Monitor'
export type PolicySeverity = 'low' | 'medium' | 'high' | 'critical'

export type Policy = {
  id: string
  name: string
  scope: string
  mode: PolicyMode
  keywords?: string[]
  patterns?: string[]
  severity?: PolicySeverity
  priority?: number
}

export type CreatePolicyInput = {
  name: string
  scope: string
  mode: PolicyMode
  keywords: string[]
  patterns?: string[]
  severity?: PolicySeverity
  priority?: number
}

/** Partial fields for PATCH /v1/policies/:id */
export type UpdatePolicyInput = {
  name?: string
  scope?: string
  mode?: PolicyMode
  keywords?: string[]
  patterns?: string[]
  severity?: PolicySeverity
  priority?: number
}

export type StatsSource = 'stats' | 'metrics' | 'logs'

export type GatewayStats = {
  interceptions: number
  blocked: number
  activePolicies: number
  evaluateTotal?: number
  evaluateBlocked?: number
  source: StatsSource
  /** 12-bucket activity series derived from audit timestamps when available. */
  interceptionSeries: number[]
  blockedSeries: number[]
}

function normalizeMode(value: unknown): PolicyMode {
  const raw = String(value ?? '').toLowerCase()
  return raw === 'monitor' ? 'Monitor' : 'Enforce'
}

function normalizeSeverity(value: unknown): PolicySeverity | undefined {
  const raw = String(value ?? '').toLowerCase()
  if (raw === 'low' || raw === 'medium' || raw === 'high' || raw === 'critical') {
    return raw
  }
  return undefined
}

function normalizePolicy(raw: Record<string, unknown>, index: number): Policy {
  const keywords = Array.isArray(raw.keywords)
    ? raw.keywords.map((k) => String(k)).filter(Boolean)
    : undefined
  const patterns = Array.isArray(raw.patterns)
    ? raw.patterns.map((k) => String(k)).filter(Boolean)
    : undefined
  const priorityRaw = raw.priority ?? raw.Priority
  const priority =
    typeof priorityRaw === 'number'
      ? priorityRaw
      : priorityRaw != null && String(priorityRaw).trim() !== ''
        ? Number(priorityRaw)
        : undefined
  return {
    id: String(raw.id ?? raw.ID ?? `pol_${index}`),
    name: String(raw.name ?? raw.Name ?? `policy-${index}`),
    scope: String(raw.scope ?? raw.Scope ?? '*'),
    mode: normalizeMode(raw.mode ?? raw.Mode),
    keywords,
    patterns,
    severity: normalizeSeverity(raw.severity ?? raw.Severity),
    priority: Number.isFinite(priority) ? priority : undefined,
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

export async function createPolicy(input: CreatePolicyInput): Promise<Policy> {
  const response = await fetch(apiUrl('/v1/policies'), {
    method: 'POST',
    headers: apiHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(input),
  })
  if (!response.ok) {
    let detail = `Failed to create policy (${response.status})`
    try {
      const body = (await response.json()) as { error?: string }
      if (body?.error) detail = body.error
    } catch {
      /* ignore */
    }
    throw new Error(detail)
  }
  const raw = (await response.json()) as Record<string, unknown>
  return normalizePolicy(raw, 0)
}

export async function deletePolicy(id: string): Promise<void> {
  const response = await fetch(apiUrl(`/v1/policies/${encodeURIComponent(id)}`), {
    method: 'DELETE',
    headers: apiHeaders(),
  })
  if (!response.ok) {
    throw new Error(`Failed to delete policy (${response.status})`)
  }
}

export async function updatePolicy(id: string, input: UpdatePolicyInput): Promise<Policy> {
  const response = await fetch(apiUrl(`/v1/policies/${encodeURIComponent(id)}`), {
    method: 'PATCH',
    headers: apiHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(input),
  })
  if (!response.ok) {
    let detail = `Failed to update policy (${response.status})`
    try {
      const body = (await response.json()) as { error?: string }
      if (body?.error) detail = body.error
    } catch {
      /* ignore */
    }
    throw new Error(detail)
  }
  const raw = (await response.json()) as Record<string, unknown>
  return normalizePolicy(raw, 0)
}

/** Probe API reachability (healthz). Does not require an API key. */
export async function probeApiHealth(signal?: AbortSignal): Promise<{
  ok: boolean
  status?: number
  latencyMs: number
}> {
  const started = performance.now()
  try {
    const response = await fetch(apiUrl('/healthz'), {
      signal,
      headers: { Accept: 'application/json' },
    })
    return {
      ok: response.ok,
      status: response.status,
      latencyMs: Math.round(performance.now() - started),
    }
  } catch {
    return { ok: false, latencyMs: Math.round(performance.now() - started) }
  }
}

/** Lightweight JSON GET that returns null on failure (for optional endpoints). */
export async function tryFetchJson(
  url: string,
  signal?: AbortSignal,
  withAuth = true,
): Promise<unknown | null> {
  try {
    const response = await fetch(url, {
      signal,
      headers: withAuth ? apiHeaders() : { Accept: 'application/json' },
    })
    if (!response.ok) return null
    return await response.json()
  } catch {
    return null
  }
}
