'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { fetchAuditLogs, type AuditEntry } from '@/lib/audit-data'
import { StatusBadge } from '@/components/status-badge'

export function AuditLogTable({ showViewAll = false }: { showViewAll?: boolean }) {
  const [entries, setEntries] = useState<AuditEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const logs = await fetchAuditLogs(controller.signal)
        setEntries(logs)
      } catch (err) {
        if (controller.signal.aborted) return
        setEntries([])
        setError(err instanceof Error ? err.message : 'Failed to load audit logs')
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    load()
    return () => controller.abort()
  }, [])

  const blocked = entries.filter((e) => e.status === 'Blocked').length

  return (
    <section aria-labelledby="audit-log-heading" className="overflow-hidden rounded-lg border border-border bg-card">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div>
          <h2 id="audit-log-heading" className="text-sm font-medium">
            Audit Log
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {loading
              ? 'Loading events…'
              : error
                ? error
                : `${entries.length} most recent events · ${blocked} blocked`}
          </p>
        </div>
        {showViewAll && (
          <Link
            href="/audit-log"
            className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            View all
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
        )}
      </header>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-left">
              <th scope="col" className="px-5 py-2.5 font-mono text-[11px] font-normal uppercase tracking-wider text-muted-foreground">
                Timestamp
              </th>
              <th scope="col" className="px-5 py-2.5 font-mono text-[11px] font-normal uppercase tracking-wider text-muted-foreground">
                Agent ID
              </th>
              <th scope="col" className="px-5 py-2.5 font-mono text-[11px] font-normal uppercase tracking-wider text-muted-foreground">
                Action Attempted
              </th>
              <th scope="col" className="px-5 py-2.5 text-right font-mono text-[11px] font-normal uppercase tracking-wider text-muted-foreground">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {!loading && !error && entries.length === 0 && (
              <tr>
                <td colSpan={4} className="px-5 py-8 text-center text-xs text-muted-foreground">
                  No audit events yet.
                </td>
              </tr>
            )}
            {entries.map((entry) => (
              <tr key={entry.id} className="transition-colors hover:bg-muted/30">
                <td className="whitespace-nowrap px-5 py-3 font-mono text-xs text-muted-foreground tabular-nums">
                  <time dateTime={entry.timestamp.replace(' ', 'T')}>{entry.timestamp}</time>
                </td>
                <td className="whitespace-nowrap px-5 py-3 font-mono text-xs">{entry.agentId}</td>
                <td className="px-5 py-3">
                  <div className="flex flex-col gap-0.5">
                    <code className="font-mono text-xs text-foreground">{entry.action}</code>
                    <span className="max-w-md truncate font-mono text-[11px] text-muted-foreground" title={entry.target}>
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
  )
}
