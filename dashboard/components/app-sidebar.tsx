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
    <aside className="sticky top-0 z-20 flex shrink-0 flex-col border-b border-sidebar-border bg-sidebar/95 backdrop-blur-md md:h-dvh md:w-60 md:border-r md:border-b-0">
      <div className="relative flex h-14 items-center gap-2.5 px-4 md:px-5">
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-sidebar-border to-transparent md:hidden"
          aria-hidden="true"
        />
        <div className="flex size-7 items-center justify-center rounded-md bg-foreground text-background shadow-[0_0_0_1px_rgba(255,255,255,0.06)]">
          <ShieldHalf className="size-4" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <span className="block text-sm font-semibold tracking-tight">AgentGuard</span>
          <span className="hidden font-mono text-[10px] text-muted-foreground md:block">
            Security console
          </span>
        </div>
        <span className="ml-auto rounded border border-sidebar-border bg-sidebar-accent/40 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          Prod
        </span>
      </div>

      <nav aria-label="Primary" className="px-2 pb-2 md:flex-1 md:px-3 md:pt-3">
        <p className="hidden px-2 pb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground md:block">
          Workspace
        </p>
        <ul className="flex gap-1 overflow-x-auto pb-1 md:flex-col md:overflow-visible md:pb-0">
          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive = href === '/' ? pathname === '/' : pathname.startsWith(href)
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'group relative flex items-center gap-2.5 whitespace-nowrap rounded-md px-2.5 py-1.5 text-sm transition-[color,background-color,transform] duration-150',
                    isActive
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                      : 'text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground',
                  )}
                >
                  {isActive ? (
                    <span
                      className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-brand md:left-0"
                      aria-hidden="true"
                    />
                  ) : null}
                  <Icon
                    className={cn(
                      'size-4 transition-colors',
                      isActive ? 'text-brand' : 'text-muted-foreground group-hover:text-foreground',
                    )}
                    aria-hidden="true"
                  />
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
          <span className="text-xs text-muted-foreground">Gateway online</span>
        </div>
        <p className="mt-1 font-mono text-[10px] tracking-wide text-muted-foreground/70">
          enforce · audit · govern
        </p>
      </div>
    </aside>
  )
}
