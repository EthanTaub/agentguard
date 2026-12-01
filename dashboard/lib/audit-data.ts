import { apiHeaders, apiUrl } from '@/lib/api'

export type AuditStatus = 'Passed' | 'Blocked'

export type AuditEntry = {
  id: string
  timestamp: string
  agentId: string
  action: string
  target: string
  status: AuditStatus
}

export const LOGS_API_URL = apiUrl('/v1/logs')

function normalizeStatus(value: unknown): AuditStatus {
  const raw = String(value ?? '').toLowerCase()
  if (raw === 'blocked' || raw === 'block') return 'Blocked'
  return 'Passed'
}

function normalizeEntry(raw: Record<string, unknown>, index: number): AuditEntry {
  return {
    id: String(raw.id ?? raw.ID ?? `evt_${index}`),
    timestamp: String(raw.timestamp ?? raw.Timestamp ?? ''),
    agentId: String(raw.agentId ?? raw.agent_id ?? raw.AgentID ?? ''),
    action: String(raw.action ?? raw.Action ?? raw.tool_name ?? raw.toolName ?? ''),
    target: String(raw.target ?? raw.Target ?? raw.prompt ?? raw.Prompt ?? ''),
    status: normalizeStatus(raw.status ?? raw.Status),
  }
}

/** Parse a GET /v1/logs payload into AuditEntry[]. */
export function parseAuditLogs(data: unknown): AuditEntry[] {
  const list = Array.isArray(data)
    ? data
    : Array.isArray((data as { logs?: unknown })?.logs)
      ? (data as { logs: unknown[] }).logs
      : Array.isArray((data as { data?: unknown })?.data)
        ? (data as { data: unknown[] }).data
        : []

  return list.map((item, index) =>
    normalizeEntry((item ?? {}) as Record<string, unknown>, index),
  )
}

export async function fetchAuditLogs(signal?: AbortSignal): Promise<AuditEntry[]> {
  const response = await fetch(apiUrl('/v1/logs'), {
    signal,
    headers: apiHeaders(),
  })
  if (!response.ok) {
    throw new Error(`Failed to load audit logs (${response.status})`)
  }
  return parseAuditLogs(await response.json())
}
