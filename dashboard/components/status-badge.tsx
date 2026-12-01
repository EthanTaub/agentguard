import { cn } from '@/lib/utils'
import type { AuditStatus } from '@/lib/audit-data'

export function StatusBadge({ status }: { status: AuditStatus }) {
  const passed = status === 'Passed'
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium',
        passed
          ? 'border-success/25 bg-success/10 text-success'
          : 'border-destructive/25 bg-destructive/10 text-destructive',
      )}
    >
      <span className={cn('size-1.5 rounded-full', passed ? 'bg-success' : 'bg-destructive')} aria-hidden="true" />
      {status}
    </span>
  )
}
