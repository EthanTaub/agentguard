import { PageHeader } from '@/components/page-header'

export const metadata = { title: 'Policies — AgentGuard' }

const policies = [
  { name: 'block-secret-exfiltration', scope: 'secrets.*', mode: 'Enforce', hits: '1,204' },
  { name: 'deny-destructive-fs', scope: 'fs.delete, fs.write', mode: 'Enforce', hits: '862' },
  { name: 'restrict-metadata-endpoints', scope: 'http.request, shell.exec', mode: 'Enforce', hits: '311' },
  { name: 'external-email-review', scope: 'email.send', mode: 'Monitor', hits: '97' },
  { name: 'refund-amount-ceiling', scope: 'stripe.refund', mode: 'Enforce', hits: '42' },
]

export default function PoliciesPage() {
  return (
    <>
      <PageHeader title="Policies" description="Rules evaluated on every agent action before it executes." />
      <div className="px-6 py-8 md:px-10">
        <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
          {policies.map((p) => (
            <li key={p.name} className="flex flex-wrap items-center gap-4 px-5 py-4">
              <div className="min-w-0 flex-1">
                <p className="font-mono text-sm">{p.name}</p>
                <p className="mt-0.5 font-mono text-xs text-muted-foreground">{p.scope}</p>
              </div>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">{p.hits} hits</span>
              <span className="rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground">{p.mode}</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
