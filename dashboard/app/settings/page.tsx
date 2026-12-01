import { ApiKeySettings } from '@/components/api-key-settings'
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

        <ApiKeySettings />
      </div>
    </>
  )
}
