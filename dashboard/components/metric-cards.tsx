import { Activity, ShieldAlert, ShieldCheck, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

type Metric = {
  label: string
  value: string
  delta: string
  trend: 'up' | 'down'
  caption: string
  icon: LucideIcon
  bars: number[]
  tone: 'brand' | 'success' | 'destructive'
}

const metrics: Metric[] = [
  {
    label: 'Total Interceptions',
    value: '1,284,392',
    delta: '+12.4%',
    trend: 'up',
    caption: 'vs. previous 7 days',
    icon: Activity,
    bars: [38, 52, 44, 61, 58, 72, 66, 80, 74, 88, 79, 92],
    tone: 'brand',
  },
  {
    label: 'Active Policies',
    value: '47',
    delta: '+3',
    trend: 'up',
    caption: 'deployed this week',
    icon: ShieldCheck,
    bars: [60, 60, 64, 64, 68, 68, 72, 72, 76, 80, 84, 88],
    tone: 'success',
  },
  {
    label: 'Threats Blocked',
    value: '3,918',
    delta: '-8.1%',
    trend: 'down',
    caption: 'vs. previous 7 days',
    icon: ShieldAlert,
    bars: [70, 82, 64, 90, 76, 58, 66, 72, 54, 60, 48, 52],
    tone: 'destructive',
  },
]

const toneBar = {
  brand: 'bg-brand',
  success: 'bg-success',
  destructive: 'bg-destructive',
}

export function MetricCards() {
  return (
    <section aria-label="Key metrics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {metrics.map(({ label, value, delta, trend, caption, icon: Icon, bars, tone }) => (
        <article key={label} className="rounded-lg border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm text-muted-foreground">{label}</h3>
            <Icon className="size-4 text-muted-foreground" aria-hidden="true" />
          </div>
          <p className="mt-3 font-mono text-3xl font-medium tracking-tight tabular-nums">{value}</p>
          <div className="mt-1 flex items-center gap-2 text-xs">
            <span
              className={cn(
                'font-mono tabular-nums',
                tone === 'destructive' ? (trend === 'down' ? 'text-success' : 'text-destructive') : 'text-success',
              )}
            >
              {delta}
            </span>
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
