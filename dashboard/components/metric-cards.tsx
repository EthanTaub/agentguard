'use client'

import { useEffect, useState } from 'react'
import { Activity, ShieldAlert, ShieldCheck, type LucideIcon } from 'lucide-react'
import type { StatsSource } from '@/lib/api'
import { emptySeries, fetchGatewayStats } from '@/lib/stats'
import { cn } from '@/lib/utils'

type Metric = {
  label: string
  value: string
  caption: string
  icon: LucideIcon
  bars: number[]
  tone: 'brand' | 'success' | 'destructive'
}

const toneBar = {
  brand: 'bg-brand',
  success: 'bg-success',
  destructive: 'bg-destructive',
}

const sourceCaption: Record<StatsSource, string> = {
  stats: 'live from /v1/stats',
  metrics: 'live from /metrics',
  logs: 'derived from audit log',
}

function formatCount(n: number): string {
  return n.toLocaleString('en-US')
}

export function MetricCards() {
  const [interceptions, setInterceptions] = useState<number | null>(null)
  const [blocked, setBlocked] = useState<number | null>(null)
  const [activePolicies, setActivePolicies] = useState<number | null>(null)
  const [source, setSource] = useState<StatsSource>('logs')
  const [interceptionSeries, setInterceptionSeries] = useState<number[]>(emptySeries())
  const [blockedSeries, setBlockedSeries] = useState<number[]>(emptySeries())
  const [error, setError] = useState<string | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      setError(null)
      try {
        const stats = await fetchGatewayStats(controller.signal)
        if (controller.signal.aborted) return
        setInterceptions(stats.interceptions)
        setBlocked(stats.blocked)
        setActivePolicies(stats.activePolicies)
        setSource(stats.source)
        setInterceptionSeries(stats.interceptionSeries)
        setBlockedSeries(stats.blockedSeries)
        setReady(true)
      } catch (err) {
        if (controller.signal.aborted) return
        setInterceptions(null)
        setBlocked(null)
        setActivePolicies(null)
        setError(err instanceof Error ? err.message : 'Failed to load metrics')
        setReady(true)
      }
    }

    void load()
    return () => controller.abort()
  }, [])

  const policyBars =
    activePolicies === null || activePolicies === 0
      ? emptySeries()
      : Array.from({ length: 12 }, (_, i) =>
          i < Math.min(12, activePolicies) ? 40 + ((i * 17) % 50) : 8,
        )

  const metrics: Metric[] = [
    {
      label: 'Total Interceptions',
      value: interceptions === null ? '—' : formatCount(interceptions),
      caption: sourceCaption[source],
      icon: Activity,
      bars: interceptionSeries,
      tone: 'brand',
    },
    {
      label: 'Active Policies',
      value: activePolicies === null ? '—' : formatCount(activePolicies),
      caption: 'loaded from API',
      icon: ShieldCheck,
      bars: policyBars,
      tone: 'success',
    },
    {
      label: 'Threats Blocked',
      value: blocked === null ? '—' : formatCount(blocked),
      caption:
        source === 'logs' ? 'enforce policy matches' : sourceCaption[source],
      icon: ShieldAlert,
      bars: blockedSeries,
      tone: 'destructive',
    },
  ]

  return (
    <section aria-label="Key metrics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {error ? (
        <div
          className="col-span-full flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/25 bg-destructive/10 px-4 py-3"
          role="alert"
        >
          <p className="text-sm text-destructive">{error}</p>
        </div>
      ) : null}
      {metrics.map(({ label, value, caption, icon: Icon, bars, tone }, index) => (
        <article
          key={label}
          className="ag-enter relative overflow-hidden rounded-lg border border-border bg-card p-5"
          style={{ animationDelay: ready ? `${index * 70}ms` : undefined }}
        >
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-border to-transparent"
            aria-hidden="true"
          />
          <div className="flex items-center justify-between">
            <h3 className="text-sm text-muted-foreground">{label}</h3>
            <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
          </div>
          <p className="mt-3 font-mono text-3xl font-medium tracking-tight tabular-nums">{value}</p>
          <div className="mt-1 flex items-center gap-2 text-xs">
            <span className="text-muted-foreground">{caption}</span>
          </div>
          <div className="mt-5 flex h-8 items-end gap-1" aria-hidden="true">
            {bars.map((h, i) => (
              <span
                key={i}
                className={cn(
                  'ag-spark flex-1 rounded-sm origin-bottom',
                  toneBar[tone],
                  i === bars.length - 1 ? 'opacity-100' : 'opacity-35',
                )}
                style={{
                  height: `${Math.max(h, h === 0 ? 4 : h)}%`,
                  animationDelay: `${index * 70 + i * 35}ms`,
                  opacity: h === 0 ? 0.12 : undefined,
                }}
              />
            ))}
          </div>
        </article>
      ))}
    </section>
  )
}
