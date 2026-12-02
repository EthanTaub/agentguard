import { AuditLogTable } from '@/components/audit-log-table'
import { MetricCards } from '@/components/metric-cards'
import { PageHeader } from '@/components/page-header'
import { PilotCta } from '@/components/pilot-cta'

export default function OverviewPage() {
  return (
    <>
      <PageHeader
        title="Overview"
        description="Real-time enforcement across every agent in your organization."
      />
      <div className="flex flex-col gap-6 px-4 py-6 sm:px-6 md:px-10 md:py-8">
        <PilotCta />
        <MetricCards />
        <AuditLogTable showViewAll />
      </div>
    </>
  )
}
