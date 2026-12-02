'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import {
  ArrowUpRight,
  Download,
  Pause,
  Play,
  RefreshCw,
  Search,
  ScrollText,
} from 'lucide-react'
import { fetchAuditLogs, type AuditEntry, type AuditStatus } from '@/lib/audit-data'
import { StatusBadge } from '@/components/status-badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const POLL_INTERVAL_MS = 10_000
const SKELETON_ROWS = 6

type StatusFilter = 'All' | AuditStatus
type TimeRange = 'all' | '1h' | '24h' | '7d'

type AuditLogTableProps = {
  showViewAll?: boolean
  enableFilters?: boolean
  /** Initial status filter. Audit log page defaults to Blocked for alert triage. */
  defaultStatusFilter?: StatusFilter
  /** Show a banner with the blocked event count when filters are enabled. */
  showBlockedBanner?: boolean
}

function SkeletonRow({ index }: { index: number }) {
  return (
    <tr aria-hidden="true">
      <td className="px-5 py-3">
        <div
          className="h-3 w-36 animate-pulse rounded bg-muted"
          style={{ animationDelay: `${index * 60}ms` }}
        />
      </td>
      <td className="px-5 py-3">
        <div
          className="h-3 w-24 animate-pulse rounded bg-muted"
          style={{ animationDelay: `${index * 60 + 40}ms` }}
        />
      </td>
      <td className="px-5 py-3">
        <div className="flex flex-col gap-1.5">
          <div
            className="h-3 w-40 animate-pulse rounded bg-muted"
            style={{ animationDelay: `${index * 60 + 80}ms` }}
          />
          <div
            className="h-2.5 w-56 max-w-full animate-pulse rounded bg-muted/70"
            style={{ animationDelay: `${index * 60 + 120}ms` }}
          />
        </div>
      </td>
      <td className="px-5 py-3 text-right">
        <div
          className="ml-auto h-5 w-16 animate-pulse rounded-full bg-muted"
          style={{ animationDelay: `${index * 60 + 100}ms` }}
        />
      </td>
    </tr>
  )
}

const statusFilters: StatusFilter[] = ['All', 'Passed', 'Blocked']
const timeRanges: { id: TimeRange; label: string }[] = [
  { id: 'all', label: 'All time' },
  { id: '1h', label: '1h' },
  { id: '24h', label: '24h' },
  { id: '7d', label: '7d' },
]

function parseEntryTime(timestamp: string): number {
  const normalized = timestamp.includes('T') ? timestamp : `${timestamp.replace(' ', 'T')}Z`
  const ms = Date.parse(normalized)
  return Number.isFinite(ms) ? ms : NaN
}

function csvEscape(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`
  }
  return value
}

function exportCsv(entries: AuditEntry[]) {
  const header = ['timestamp', 'agent_id', 'action', 'target', 'status']
  const rows = entries.map((e) =>
    [e.timestamp, e.agentId, e.action, e.target, e.status].map(csvEscape).join(','),
  )
  const blob = new Blob([[header.join(','), ...rows].join('\n')], {
    type: 'text/csv;charset=utf-8',
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')
  a.href = url
  a.download = `agentguard-audit-${stamp}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

function isTypingTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false
  const tag = el.tagName
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    el.isContentEditable
  )
}

export function AuditLogTable({
  showViewAll = false,
  enableFilters = false,
  defaultStatusFilter = 'All',
  showBlockedBanner = false,
}: AuditLogTableProps) {
  const [entries, setEntries] = useState<AuditEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [paused, setPaused] = useState(false)
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(defaultStatusFilter)
  const [timeRange, setTimeRange] = useState<TimeRange>('all')
  const [agentFilter, setAgentFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(-1)
  const hasLoadedRef = useRef(false)
  const abortRef = useRef<AbortController | null>(null)
  const searchRef = useRef<HTMLInputElement | null>(null)
  const rowRefs = useRef<(HTMLTableRowElement | null)[]>([])

  const load = useCallback(async (opts?: { silent?: boolean }) => {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    const silent = Boolean(opts?.silent) && hasLoadedRef.current
    if (silent) {
      setRefreshing(true)
    } else {
      setLoading(true)
    }
    setError(null)

    try {
      const logs = await fetchAuditLogs(controller.signal)
      if (controller.signal.aborted) return
      setEntries(logs)
      hasLoadedRef.current = true
    } catch (err) {
      if (controller.signal.aborted) return
      if (!hasLoadedRef.current) setEntries([])
      setError(err instanceof Error ? err.message : 'Failed to load audit logs')
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false)
        setRefreshing(false)
      }
    }
  }, [])

  useEffect(() => {
    void load()
    return () => abortRef.current?.abort()
  }, [load])

  useEffect(() => {
    if (paused) return
    const id = window.setInterval(() => {
      void load({ silent: true })
    }, POLL_INTERVAL_MS)
    return () => window.clearInterval(id)
  }, [load, paused])

  const agentIds = useMemo(() => {
    const set = new Set<string>()
    for (const e of entries) {
      if (e.agentId) set.add(e.agentId)
    }
    return Array.from(set).sort()
  }, [entries])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const now = Date.now()
    const rangeMs =
      timeRange === '1h'
        ? 60 * 60 * 1000
        : timeRange === '24h'
          ? 24 * 60 * 60 * 1000
          : timeRange === '7d'
            ? 7 * 24 * 60 * 60 * 1000
            : null

    return entries.filter((entry) => {
      if (statusFilter !== 'All' && entry.status !== statusFilter) return false
      if (agentFilter !== 'all' && entry.agentId !== agentFilter) return false
      if (rangeMs != null) {
        const t = parseEntryTime(entry.timestamp)
        if (!Number.isFinite(t) || now - t > rangeMs) return false
      }
      if (!q) return true
      return (
        entry.agentId.toLowerCase().includes(q) ||
        entry.action.toLowerCase().includes(q) ||
        entry.target.toLowerCase().includes(q) ||
        entry.status.toLowerCase().includes(q)
      )
    })
  }, [agentFilter, entries, query, statusFilter, timeRange])

  useEffect(() => {
    setSelectedIndex(-1)
  }, [filtered])

  useEffect(() => {
    if (!enableFilters) return

    function onKeyDown(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return

      if (e.key === '/' && !isTypingTarget(e.target)) {
        e.preventDefault()
        searchRef.current?.focus()
        searchRef.current?.select()
        return
      }

      if (e.key === 'Escape') {
        if (isTypingTarget(e.target)) {
          ;(e.target as HTMLElement).blur()
          return
        }
        if (query || statusFilter !== 'All' || timeRange !== 'all' || agentFilter !== 'all') {
          setQuery('')
          setStatusFilter('All')
          setTimeRange('all')
          setAgentFilter('all')
          setSelectedIndex(-1)
        }
        return
      }

      if (isTypingTarget(e.target)) return

      if (e.key === '1') setStatusFilter('All')
      if (e.key === '2') setStatusFilter('Passed')
      if (e.key === '3') setStatusFilter('Blocked')

      if (e.key === 'j' || e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex((i) => Math.min(filtered.length - 1, Math.max(0, i + 1)))
      }
      if (e.key === 'k' || e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex((i) => Math.max(0, i <= 0 ? 0 : i - 1))
      }
      if (e.key === 'e' && filtered.length > 0) {
        e.preventDefault()
        exportCsv(filtered)
      }
      if (e.key === 'r') {
        e.preventDefault()
        void load({ silent: hasLoadedRef.current })
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [agentFilter, enableFilters, filtered, load, query, statusFilter, timeRange])

  useEffect(() => {
    if (selectedIndex < 0) return
    rowRefs.current[selectedIndex]?.scrollIntoView({ block: 'nearest' })
  }, [selectedIndex])

  const blocked = entries.filter((e) => e.status === 'Blocked').length
  const showingFiltered =
    enableFilters &&
    (statusFilter !== 'All' ||
      query.trim().length > 0 ||
      timeRange !== 'all' ||
      agentFilter !== 'all')

  let subtitle: string
  if (loading && !hasLoadedRef.current) {
    subtitle = 'Loading events…'
  } else if (error && !hasLoadedRef.current) {
    subtitle = 'Could not load events'
  } else if (showingFiltered) {
    subtitle = `${filtered.length} of ${entries.length} events · ${blocked} blocked`
  } else {
    subtitle = `${entries.length} most recent events · ${blocked} blocked`
  }

  function clearFilters() {
    setStatusFilter('All')
    setQuery('')
    setTimeRange('all')
    setAgentFilter('all')
    setSelectedIndex(-1)
  }

  return (
    <div className="flex flex-col gap-3">
      {showBlockedBanner && blocked > 0 ? (
        <div
          role="status"
          className="ag-enter flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/25 bg-destructive/10 px-4 py-3"
        >
          <div>
            <p className="text-sm font-medium text-destructive">
              {blocked} blocked {blocked === 1 ? 'event' : 'events'}
            </p>
            <p className="mt-0.5 text-xs text-destructive/80">
              Enforce policies denied these agent actions. Review and adjust policies if needed.
            </p>
          </div>
          {enableFilters && statusFilter !== 'Blocked' ? (
            <Button type="button" variant="outline" size="xs" onClick={() => setStatusFilter('Blocked')}>
              Show blocked
            </Button>
          ) : null}
        </div>
      ) : null}

      <section
        aria-labelledby="audit-log-heading"
        className="overflow-hidden rounded-lg border border-border bg-card"
      >
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
          <div>
            <h2 id="audit-log-heading" className="text-sm font-medium tracking-tight">
              Audit Log
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => setPaused((p) => !p)}
              aria-pressed={paused}
              title={paused ? 'Resume auto-refresh' : 'Pause auto-refresh'}
            >
              {paused ? <Play className="size-3" aria-hidden="true" /> : <Pause className="size-3" aria-hidden="true" />}
              {paused ? 'Resume' : 'Pause'}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => void load({ silent: hasLoadedRef.current })}
              disabled={loading || refreshing}
              title="Refresh (r)"
            >
              <RefreshCw className={cn('size-3', (loading || refreshing) && 'animate-spin')} aria-hidden="true" />
              Refresh
            </Button>
            {enableFilters ? (
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() => exportCsv(filtered)}
                disabled={filtered.length === 0}
                title="Export CSV (e)"
              >
                <Download className="size-3" aria-hidden="true" />
                Export CSV
              </Button>
            ) : null}
            {showViewAll && (
              <Link
                href="/audit-log"
                className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                View all
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </Link>
            )}
          </div>
        </header>

        {enableFilters && (
          <div className="space-y-3 border-b border-border px-5 py-3">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div
                role="group"
                aria-label="Filter by status"
                className="inline-flex rounded-md border border-border p-0.5"
              >
                {statusFilters.map((status, i) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={cn(
                      'rounded-[calc(var(--radius-md)-2px)] px-2.5 py-1 text-xs transition-colors',
                      statusFilter === status
                        ? 'bg-muted text-foreground'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                    aria-pressed={statusFilter === status}
                    title={`Shortcut ${i + 1}`}
                  >
                    {status}
                  </button>
                ))}
              </div>

              <div
                role="group"
                aria-label="Filter by time range"
                className="inline-flex rounded-md border border-border p-0.5"
              >
                {timeRanges.map((range) => (
                  <button
                    key={range.id}
                    type="button"
                    onClick={() => setTimeRange(range.id)}
                    className={cn(
                      'rounded-[calc(var(--radius-md)-2px)] px-2.5 py-1 text-xs transition-colors',
                      timeRange === range.id
                        ? 'bg-muted text-foreground'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                    aria-pressed={timeRange === range.id}
                  >
                    {range.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <label className="block text-xs sm:w-44">
                <span className="sr-only">Filter by agent</span>
                <select
                  value={agentFilter}
                  onChange={(e) => setAgentFilter(e.target.value)}
                  className="h-8 w-full rounded-md border border-border bg-background px-2.5 font-mono text-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <option value="all">All agents</option>
                  {agentIds.map((id) => (
                    <option key={id} value={id}>
                      {id}
                    </option>
                  ))}
                </select>
              </label>

              <label className="relative block min-w-0 flex-1">
                <span className="sr-only">Filter by agent, action, or prompt</span>
                <Search
                  className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <input
                  ref={searchRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter agent, action, prompt…  (/ to focus)"
                  className="h-8 w-full rounded-md border border-border bg-background pr-3 pl-8 text-xs outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                />
              </label>
            </div>

            <p className="font-mono text-[10px] text-muted-foreground/80">
              Keys: <kbd className="rounded border border-border px-1">/</kbd> search ·{' '}
              <kbd className="rounded border border-border px-1">1</kbd>
              <kbd className="rounded border border-border px-1">2</kbd>
              <kbd className="rounded border border-border px-1">3</kbd> status ·{' '}
              <kbd className="rounded border border-border px-1">j</kbd>/
              <kbd className="rounded border border-border px-1">k</kbd> move ·{' '}
              <kbd className="rounded border border-border px-1">e</kbd> export ·{' '}
              <kbd className="rounded border border-border px-1">Esc</kbd> clear
            </p>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-left">
                <th
                  scope="col"
                  className="px-5 py-2.5 font-mono text-[11px] font-normal uppercase tracking-wider text-muted-foreground"
                >
                  Timestamp
                </th>
                <th
                  scope="col"
                  className="px-5 py-2.5 font-mono text-[11px] font-normal uppercase tracking-wider text-muted-foreground"
                >
                  Agent ID
                </th>
                <th
                  scope="col"
                  className="px-5 py-2.5 font-mono text-[11px] font-normal uppercase tracking-wider text-muted-foreground"
                >
                  Action Attempted
                </th>
                <th
                  scope="col"
                  className="px-5 py-2.5 text-right font-mono text-[11px] font-normal uppercase tracking-wider text-muted-foreground"
                >
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading && !hasLoadedRef.current && (
                <>
                  {Array.from({ length: SKELETON_ROWS }, (_, index) => (
                    <SkeletonRow key={index} index={index} />
                  ))}
                </>
              )}

              {!loading && error && !hasLoadedRef.current && (
                <tr>
                  <td colSpan={4} className="px-5 py-12 text-center">
                    <ScrollText
                      className="mx-auto size-8 text-muted-foreground/50"
                      aria-hidden="true"
                    />
                    <p className="mt-3 text-sm font-medium">Unable to load audit events</p>
                    <p className="mt-1 text-xs text-muted-foreground">{error}</p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="mt-4"
                      onClick={() => void load()}
                    >
                      <RefreshCw className="size-3.5" aria-hidden="true" />
                      Retry
                    </Button>
                  </td>
                </tr>
              )}

              {!loading && !error && hasLoadedRef.current && filtered.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-12 text-center">
                    <ScrollText
                      className="mx-auto size-8 text-muted-foreground/50"
                      aria-hidden="true"
                    />
                    <p className="mt-3 text-sm font-medium">
                      {showingFiltered ? 'No matching events' : 'No audit events yet'}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {showingFiltered
                        ? 'Try a different status, agent, range, or search term.'
                        : 'Events will appear here once agents start making requests.'}
                    </p>
                    {showingFiltered && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="mt-4"
                        onClick={clearFilters}
                      >
                        Clear filters
                      </Button>
                    )}
                  </td>
                </tr>
              )}

              {error && hasLoadedRef.current && (
                <tr>
                  <td colSpan={4} className="border-b border-border bg-destructive/5 px-5 py-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs text-destructive">Refresh failed: {error}</p>
                      <Button type="button" variant="outline" size="xs" onClick={() => void load({ silent: true })}>
                        Retry
                      </Button>
                    </div>
                  </td>
                </tr>
              )}

              {filtered.map((entry, index) => (
                <tr
                  key={entry.id}
                  ref={(el) => {
                    rowRefs.current[index] = el
                  }}
                  tabIndex={selectedIndex === index ? 0 : -1}
                  data-selected={selectedIndex === index || undefined}
                  className={cn(
                    'transition-colors hover:bg-muted/30 focus-visible:bg-muted/40 focus-visible:outline-none',
                    selectedIndex === index && 'bg-muted/40',
                  )}
                  onClick={() => setSelectedIndex(index)}
                >
                  <td className="whitespace-nowrap px-5 py-3 font-mono text-xs text-muted-foreground tabular-nums">
                    <time dateTime={entry.timestamp.replace(' ', 'T')}>{entry.timestamp}</time>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 font-mono text-xs">{entry.agentId}</td>
                  <td className="px-5 py-3">
                    <div className="flex flex-col gap-0.5">
                      <code className="font-mono text-xs text-foreground">{entry.action}</code>
                      <span
                        className="max-w-md truncate font-mono text-[11px] text-muted-foreground"
                        title={entry.target}
                      >
                        {entry.target}
                      </span>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-right">
                    <StatusBadge status={entry.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
