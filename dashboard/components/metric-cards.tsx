'use client'

import { useEffect, useState } from 'react'
import { Activity, ShieldAlert, ShieldCheck, type LucideIcon } from 'lucide-react'
import { fetchAuditLogs } from '@/lib/audit-data'
import { fetchPolicies } from '@/lib/api'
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

function formatCount(n: number): string {
  return n.toLocaleString('en-US')
}

function sparkBars(seed: number, count = 12): number[] {
  const bars: number[] = []
  let x = Math.max(1, seed)
  for (let i = 0; i < count; i++) {
    x = (x * 1103515245 + 12345) & 0x7fffffff
    bars.push(35 + (x % 55))
  }
  return bars
}

export function MetricCards() {
  const [interceptions, setInterceptions] = useState<number | null>(null)
  const [blocked, setBlocked] = useState<number | null>(null)
  const [activePolicies, setActivePolicies] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      setError(null)
      try {
        const [logs, policies] = await Promise.all([
          fetchAuditLogs(controller.signal),
          fetchPolicies(controller.signal),
        ])
        if (controller.signal.aborted) return
        setInterceptions(logs.length)
        setBlocked(logs.filter((e) => e.status === 'Blocked').length)
        setActivePolicies(policies.length)
      } catch (err) {
        if (controller.signal.aborted) return
        setInterceptions(null)
        setBlocked(null)
        setActivePolicies(null)
        setError(err instanceof Error ? err.message : 'Failed to load metrics')
      }
    }

    load()
    return () => controller.abort()
  }, [])

  const metrics: Metric[] = [
    {
      label: 'Total Interceptions',
      value: interceptions === null ? '—' : formatCount(interceptions),
      caption: 'from live audit log',
      icon: Activity,
      bars: sparkBars(interceptions ?? 1),
      tone: 'brand',
    },
    {
      label: 'Active Policies',
      value: activePolicies === null ? '—' : formatCount(activePolicies),
      caption: 'loaded from API',
      icon: ShieldCheck,
      bars: sparkBars((activePolicies ?? 1) * 17),
      tone: 'success',
    },
    {
      label: 'Threats Blocked',
      value: blocked === null ? '—' : formatCount(blocked),
      caption: 'enforce policy matches',
      icon: ShieldAlert,
      bars: sparkBars((blocked ?? 1) * 31),
      tone: 'destructive',
    },
  ]

  return (
    <section aria-label="Key metrics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {error ? (
        <p className="col-span-full text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      {metrics.map(({ label, value, caption, icon: Icon, bars, tone }) => (
        <article key={label} className="rounded-lg border border-border bg-card p-5">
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
                className={cn('flex-1 rounded-sm', toneBar[tone], i === bars.length - 1 ? 'opacity-100' : 'opacity-30')}
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
        </article>
      ))}
    </section>
  )
}
