import { AuditLogTable } from '@/components/audit-log-table'
import { PageHeader } from '@/components/page-header'

export const metadata = { title: 'Audit Log — AgentGuard' }

export default function AuditLogPage() {
  return (
    <>
      <PageHeader title="Audit Log" description="Every action attempted by your agents, evaluated against policy." />
      <div className="px-6 py-8 md:px-10">
        <AuditLogTable enableFilters defaultStatusFilter="Blocked" showBlockedBanner />
      </div>
    </>
  )
}
