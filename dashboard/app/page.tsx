import { AuditLogTable } from '@/components/audit-log-table'
import { MetricCards } from '@/components/metric-cards'
import { PageHeader } from '@/components/page-header'

export default function OverviewPage() {
  return (
    <>
      <PageHeader title="Overview" description="Real-time enforcement across every agent in your organization." />
      <div className="flex flex-col gap-6 px-6 py-8 md:px-10">
        <MetricCards />
        <AuditLogTable showViewAll />
      </div>
    </>
  )
}
