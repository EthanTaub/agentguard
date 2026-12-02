import Link from 'next/link'
import { Share2 } from 'lucide-react'
import { ApiKeySettings } from '@/components/api-key-settings'
import { PageHeader } from '@/components/page-header'
import { buttonVariants } from '@/components/ui/button'
import { API_BASE_URL, DOCS_PILOT_URL, DOCS_QUICKSTART_URL } from '@/lib/api'
import { cn } from '@/lib/utils'

export const metadata = { title: 'Settings — AgentGuard' }

const workspace = [
  { label: 'Organization', value: 'Acme Corp' },
  { label: 'Region', value: 'us-east-1' },
  { label: 'Default enforcement mode', value: 'Enforce' },
  { label: 'Log retention', value: '90 days' },
]

const endpoints = [
  { label: 'Evaluate', value: `${API_BASE_URL}/v1/evaluate` },
  { label: 'Policies', value: `${API_BASE_URL}/v1/policies` },
  { label: 'Audit logs', value: `${API_BASE_URL}/v1/logs` },
  { label: 'Stats (optional)', value: `${API_BASE_URL}/v1/stats` },
]

export default function SettingsPage() {
  return (
    <>
      <PageHeader
        title="Settings"
        description="Workspace configuration and gateway connectivity for AgentGuard."
      />
      <div className="space-y-6 px-4 py-6 sm:px-6 md:px-10 md:py-8">
        <ApiKeySettings />

        <section
          aria-labelledby="pilot-partner-heading"
          className="rounded-lg border border-border bg-card px-5 py-4"
        >
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-muted/40">
              <Share2 className="size-4 text-muted-foreground" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 id="pilot-partner-heading" className="text-sm font-medium tracking-tight">
                Share with a pilot partner
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Send the API base URL and a key so their staging bot can call evaluate. They paste
                the key here (or set{' '}
                <code className="font-mono text-foreground">AGENTGUARD_API_KEY</code> /{' '}
                <code className="font-mono text-foreground">X-API-Key</code>) and follow Quickstart.
                Mint keys via the API admin endpoint when auth is enforced; until then use the
                shared org key you configure above.
              </p>
              <dl className="mt-3 grid gap-2 sm:grid-cols-2">
                <div className="rounded-md border border-border bg-background/60 px-3 py-2.5">
                  <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">
                    API URL
                  </dt>
                  <dd className="mt-1 break-all font-mono text-xs">{API_BASE_URL}</dd>
                </div>
                <div className="rounded-md border border-border bg-background/60 px-3 py-2.5">
                  <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">
                    How they get a key
                  </dt>
                  <dd className="mt-1 text-xs text-muted-foreground">
                    You issue one (admin mint or shared pilot key) → they save it in Settings or env.
                  </dd>
                </div>
              </dl>
              <div className="mt-3 flex flex-wrap gap-2">
                <a
                  href={DOCS_PILOT_URL}
                  target="_blank"
                  rel="noreferrer"
                  className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
                >
                  Pilot offer template
                </a>
                <a
                  href={DOCS_QUICKSTART_URL}
                  target="_blank"
                  rel="noreferrer"
                  className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
                >
                  Quickstart
                </a>
                <Link
                  href="/pricing"
                  className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
                >
                  Pricing / Agency Partner
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="workspace-heading">
          <h2 id="workspace-heading" className="mb-3 text-sm font-medium tracking-tight">
            Workspace
          </h2>
          <dl className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
            {workspace.map((s) => (
              <div
                key={s.label}
                className="flex flex-wrap items-center justify-between gap-2 px-5 py-4"
              >
                <dt className="text-sm text-muted-foreground">{s.label}</dt>
                <dd className="font-mono text-sm break-all text-right">{s.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="endpoints-heading">
          <h2 id="endpoints-heading" className="mb-3 text-sm font-medium tracking-tight">
            Gateway paths
          </h2>
          <dl className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
            {endpoints.map((s) => (
              <div
                key={s.label}
                className="flex flex-wrap items-center justify-between gap-2 px-5 py-4"
              >
                <dt className="text-sm text-muted-foreground">{s.label}</dt>
                <dd className="max-w-full font-mono text-xs break-all text-right text-foreground/90 sm:text-sm">
                  {s.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </>
  )
}
