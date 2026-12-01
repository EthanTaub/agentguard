import { PageHeader } from '@/components/page-header'
import { API_BASE_URL } from '@/lib/api'

export const metadata = { title: 'Settings — AgentGuard' }

const settings = [
  { label: 'Organization', value: 'Acme Corp' },
  { label: 'Region', value: 'us-east-1' },
  { label: 'Default enforcement mode', value: 'Enforce' },
  { label: 'Log retention', value: '90 days' },
  { label: 'API endpoint', value: API_BASE_URL },
  { label: 'Evaluate path', value: `${API_BASE_URL}/v1/evaluate` },
  { label: 'Policies path', value: `${API_BASE_URL}/v1/policies` },
]

const apiKeyConfigured = Boolean(process.env.NEXT_PUBLIC_AGENTGUARD_API_KEY?.trim())

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" description="Workspace configuration for the AgentGuard gateway." />
      <div className="px-6 py-8 md:px-10 space-y-6">
        <dl className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
          {settings.map((s) => (
            <div key={s.label} className="flex flex-wrap items-center justify-between gap-2 px-5 py-4">
              <dt className="text-sm text-muted-foreground">{s.label}</dt>
              <dd className="font-mono text-sm break-all text-right">{s.value}</dd>
            </div>
          ))}
        </dl>

        <section className="rounded-lg border border-border bg-card px-5 py-4">
          <h2 className="text-sm font-medium">API authentication</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Set <code className="font-mono text-foreground">NEXT_PUBLIC_AGENTGUARD_API_KEY</code> in the
            dashboard environment to match the API&apos;s{' '}
            <code className="font-mono text-foreground">AGENTGUARD_API_KEY</code>. When present, the
            dashboard sends it as <code className="font-mono text-foreground">X-API-Key</code> on API
            requests. No interactive login is required for this MVP.
          </p>
          <p className="mt-3 font-mono text-sm">
            Status: {apiKeyConfigured ? 'configured' : 'not set (open if API key also unset)'}
          </p>
        </section>
      </div>
    </>
  )
}
