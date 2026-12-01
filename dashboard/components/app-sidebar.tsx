'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutGrid, ScrollText, Settings, ShieldCheck, ShieldHalf, Tag } from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/', label: 'Overview', icon: LayoutGrid },
  { href: '/policies', label: 'Policies', icon: ShieldCheck },
  { href: '/audit-log', label: 'Audit Log', icon: ScrollText },
  { href: '/pricing', label: 'Pricing', icon: Tag },
  { href: '/settings', label: 'Settings', icon: Settings },
]

export function AppSidebar() {
  const pathname = usePathname()

  return (
    <aside className="sticky top-0 z-20 flex shrink-0 flex-col border-b border-sidebar-border bg-sidebar md:h-dvh md:w-60 md:border-r md:border-b-0">
      <div className="flex h-14 items-center gap-2.5 px-4 md:px-5">
        <div className="flex size-7 items-center justify-center rounded-md border border-sidebar-border bg-foreground text-background">
          <ShieldHalf className="size-4" aria-hidden="true" />
        </div>
        <span className="text-sm font-semibold tracking-tight">AgentGuard</span>
        <span className="ml-auto rounded border border-sidebar-border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          Prod
        </span>
      </div>

      <nav aria-label="Primary" className="px-2 pb-2 md:flex-1 md:px-3 md:pt-2">
        <p className="hidden px-2 pb-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground md:block">
          Workspace
        </p>
        <ul className="flex gap-1 overflow-x-auto md:flex-col">
          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive = href === '/' ? pathname === '/' : pathname.startsWith(href)
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'flex items-center gap-2.5 whitespace-nowrap rounded-md px-2.5 py-1.5 text-sm transition-colors',
                    isActive
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                      : 'text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground',
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="hidden border-t border-sidebar-border p-4 md:block">
        <div className="flex items-center gap-2">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-success" />
          </span>
          <span className="text-xs text-muted-foreground">All systems operational</span>
        </div>
        <p className="mt-1 font-mono text-[10px] text-muted-foreground/70">gateway v2.14.0 · us-east-1</p>
      </div>
    </aside>
  )
}
