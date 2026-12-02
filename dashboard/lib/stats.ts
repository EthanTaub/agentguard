import {
  apiUrl,
  fetchPolicies,
  tryFetchJson,
  type GatewayStats,
  type StatsSource,
} from '@/lib/api'
import { fetchAuditLogs } from '@/lib/audit-data'

function numField(raw: Record<string, unknown>, ...keys: string[]): number | undefined {
  for (const key of keys) {
    const value = raw[key]
    if (typeof value === 'number' && Number.isFinite(value)) return value
    if (typeof value === 'string' && value.trim() !== '') {
      const n = Number(value)
      if (Number.isFinite(n)) return n
    }
  }
  return undefined
}

function parseStatsPayload(data: unknown): Partial<GatewayStats> | null {
  if (!data || typeof data !== 'object') return null
  const raw = data as Record<string, unknown>
  const interceptions = numField(
    raw,
    'interceptions',
    'total_interceptions',
    'evaluate_total',
    'requests_total',
    'total',
  )
  const blocked = numField(
    raw,
    'blocked',
    'threats_blocked',
    'evaluate_blocked',
    'blocked_total',
  )
  const activePolicies = numField(raw, 'active_policies', 'policies', 'policy_count')
  const evaluateTotal = numField(raw, 'evaluate_total')
  const evaluateBlocked = numField(raw, 'evaluate_blocked')
  if (
    interceptions == null &&
    blocked == null &&
    activePolicies == null &&
    evaluateTotal == null &&
    evaluateBlocked == null
  ) {
    return null
  }
  return {
    interceptions: interceptions ?? evaluateTotal ?? 0,
    blocked: blocked ?? evaluateBlocked ?? 0,
    activePolicies: activePolicies ?? 0,
    evaluateTotal: evaluateTotal ?? interceptions,
    evaluateBlocked: evaluateBlocked ?? blocked,
  }
}

/** Empty 12-bucket series used when no timestamped events exist. */
export function emptySeries(length = 12): number[] {
  return Array.from({ length }, () => 0)
}

/**
 * Bucket audit timestamps into equal windows spanning the data range
 * (or the last hour if all stamps collapse). Returns heights 0–100 for sparklines.
 */
export function seriesFromTimestamps(timestamps: string[], bucketCount = 12): number[] {
  if (timestamps.length === 0) return emptySeries(bucketCount)

  const times = timestamps
    .map((t) => Date.parse(t.includes('T') ? t : `${t.replace(' ', 'T')}Z`))
    .filter((n) => Number.isFinite(n))
    .sort((a, b) => a - b)

  if (times.length === 0) return emptySeries(bucketCount)

  let min = times[0]
  let max = times[times.length - 1]
  if (max <= min) {
    min = max - 60 * 60 * 1000
  }
  const span = max - min
  const counts = Array.from({ length: bucketCount }, () => 0)
  for (const t of times) {
    const idx = Math.min(bucketCount - 1, Math.floor(((t - min) / span) * bucketCount))
    counts[idx] += 1
  }
  const peak = Math.max(1, ...counts)
  return counts.map((c) => (c === 0 ? 0 : Math.max(12, Math.round((c / peak) * 100))))
}

/**
 * Prefer GET /v1/stats when the gateway exposes it; otherwise use /metrics
 * counters and/or derive totals from audit logs + policies.
 */
export async function fetchGatewayStats(signal?: AbortSignal): Promise<GatewayStats> {
  const [statsRaw, metricsRaw, logs, policies] = await Promise.all([
    tryFetchJson(apiUrl('/v1/stats'), signal, true),
    tryFetchJson(apiUrl('/metrics'), signal, false),
    fetchAuditLogs(signal).catch(() => []),
    fetchPolicies(signal).catch(() => []),
  ])

  const fromStats = parseStatsPayload(statsRaw)
  const fromMetrics = parseStatsPayload(metricsRaw)

  const blockedLogs = logs.filter((e) => e.status === 'Blocked')
  const interceptionSeries = seriesFromTimestamps(logs.map((e) => e.timestamp))
  const blockedSeries = seriesFromTimestamps(blockedLogs.map((e) => e.timestamp))

  const finish = (
    source: StatsSource,
    interceptions: number,
    blocked: number,
    activePolicies: number,
    evaluateTotal?: number,
    evaluateBlocked?: number,
  ): GatewayStats => ({
    interceptions,
    blocked,
    activePolicies,
    evaluateTotal,
    evaluateBlocked,
    source,
    interceptionSeries,
    blockedSeries,
  })

  if (fromStats) {
    return finish(
      'stats',
      fromStats.interceptions ?? logs.length,
      fromStats.blocked ?? blockedLogs.length,
      fromStats.activePolicies || policies.length,
      fromStats.evaluateTotal,
      fromStats.evaluateBlocked,
    )
  }

  if (fromMetrics) {
    return finish(
      'metrics',
      fromMetrics.interceptions || logs.length,
      fromMetrics.blocked || blockedLogs.length,
      fromMetrics.activePolicies || policies.length,
      fromMetrics.evaluateTotal,
      fromMetrics.evaluateBlocked,
    )
  }

  return finish('logs', logs.length, blockedLogs.length, policies.length)
}
