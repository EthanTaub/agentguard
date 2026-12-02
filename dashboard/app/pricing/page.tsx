import Link from 'next/link'
import { PageHeader } from '@/components/page-header'
import { buttonVariants } from '@/components/ui/button'
import { DOCS_PILOT_URL, DOCS_QUICKSTART_URL } from '@/lib/api'
import { cn } from '@/lib/utils'
import { Check } from 'lucide-react'

export const metadata = { title: 'Pricing — AgentGuard' }

const tiers = [
  {
    name: 'Free',
    badge: 'Pilot',
    price: '$0',
    period: 'during pilot',
    description:
      'Run a 2-week pilot on one staging bot — evaluate API, default policies, and audit log.',
    features: [
      'Evaluate API for one pilot environment',
      'Default policy templates (injection / secrets)',
      'Dashboard access for a small review team',
      'Short audit-log retention',
      'Community / async support',
    ],
    cta: 'Start free pilot',
    href: '/settings',
    highlighted: false,
    note: 'No credit card. Paste an API key in Settings and follow Quickstart.',
  },
  {
    name: 'Pro',
    badge: 'After pilot',
    price: '$49',
    period: '/ month',
    description:
      'Convert after a successful pilot when you need dedicated keys, retention, and higher limits.',
    features: [
      'Dedicated API keys per workspace',
      'Longer log retention (e.g. 90 days)',
      'Higher evaluate rate limits',
      'Email support',
      'Stripe Checkout (when billing is enabled)',
    ],
    cta: 'Upgrade after pilot',
    href: '#billing-note',
    highlighted: false,
    note: 'Checkout uses STRIPE_PRICE_ID env placeholders — see docs/BILLING.md.',
  },
  {
    name: 'Agency Partner',
    badge: 'Recommended',
    price: 'Custom',
    period: '',
    description:
      'For agencies packaging guardrails into client bots — white-label-friendly path after intro.',
    features: [
      'Everything in Pro',
      'Multi-client pilot → paid conversion support',
      'Shared success metrics & weekly allow/deny summary',
      'Signed DPA path (see docs/legal/DPA.md)',
      'SSO / custom retention (roadmap)',
    ],
    cta: 'Book intro',
    href: '#book-intro',
    highlighted: true,
    note: 'Start from the one-page offer in docs/PILOT.md — scope, 2 weeks, go/no-go.',
  },
] as const

export default function PricingPage() {
  return (
    <>
      <PageHeader
        title="Pricing"
        description="Pilot first on Free. Convert to Pro or Agency Partner when the metrics clear."
      />
      <div className="px-4 py-6 sm:px-6 md:px-10 md:py-8">
        <div className="mb-8 flex flex-col gap-3 rounded-lg border border-border bg-card px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-sm font-medium tracking-tight">Agencies shipping client bots</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Drop-in evaluate + audit trail without a six-month platform project. Use the Agency
              Partner path and the 2-week pilot template.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Link
              href="/settings"
              className={cn(buttonVariants({ variant: 'default', size: 'sm' }))}
            >
              Start free pilot
            </Link>
            <a
              href="#book-intro"
              className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
            >
              Book intro
            </a>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {tiers.map((tier) => (
            <section
              key={tier.name}
              className={
                tier.highlighted
                  ? 'flex flex-col rounded-lg border border-foreground/25 bg-card p-6 shadow-[0_0_0_1px_rgba(255,255,255,0.04)]'
                  : 'flex flex-col rounded-lg border border-border bg-card p-6'
              }
            >
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="text-lg font-semibold tracking-tight">{tier.name}</h2>
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  {tier.badge}
                </span>
              </div>
              <p className="mt-3 flex items-baseline gap-1">
                <span className="text-3xl font-semibold tracking-tight">{tier.price}</span>
                {tier.period ? (
                  <span className="text-sm text-muted-foreground">{tier.period}</span>
                ) : null}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">{tier.description}</p>
              <ul className="mt-6 flex flex-1 flex-col gap-2.5">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex gap-2 text-sm">
                    <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-8 space-y-2">
                <Link
                  href={tier.href}
                  className={cn(
                    buttonVariants({ variant: tier.highlighted ? 'default' : 'outline' }),
                    'w-full',
                  )}
                >
                  {tier.cta}
                </Link>
                <p className="text-xs text-muted-foreground">{tier.note}</p>
              </div>
            </section>
          ))}
        </div>

        <section
          id="book-intro"
          className="mt-10 scroll-mt-8 rounded-lg border border-border bg-card px-5 py-4"
        >
          <h2 className="text-sm font-medium">Book an intro / start the pilot</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Fill the one-page offer (
            <a
              href={DOCS_PILOT_URL}
              target="_blank"
              rel="noreferrer"
              className="text-foreground underline-offset-4 hover:underline"
            >
              docs/PILOT.md
            </a>
            ): scope, 2-week window, success metrics, go/no-go. Then share API URL + key from{' '}
            <Link href="/settings" className="text-foreground underline-offset-4 hover:underline">
              Settings
            </Link>{' '}
            (“Share with a pilot partner”). Kickoff is a short call; wrap-up decides Pro or Agency
            Partner.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <a
              href={DOCS_PILOT_URL}
              target="_blank"
              rel="noreferrer"
              className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
            >
              Open pilot template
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
              href="/settings"
              className={cn(buttonVariants({ variant: 'outline', size: 'sm' }))}
            >
              Get API key setup
            </Link>
          </div>
        </section>

        <section
          id="billing-note"
          className="mt-4 scroll-mt-8 rounded-lg border border-border bg-card px-5 py-4"
        >
          <h2 className="text-sm font-medium">Stripe Checkout (stub)</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Paid upgrades will redirect through Stripe Checkout. Configure{' '}
            <code className="font-mono text-foreground">STRIPE_PRICE_ID</code> /{' '}
            <code className="font-mono text-foreground">STRIPE_PRICE_ID_PRO</code> and server-only{' '}
            <code className="font-mono text-foreground">STRIPE_SECRET_KEY</code> in environment
            variables. Never commit secret keys. Details:{' '}
            <code className="font-mono text-foreground">docs/BILLING.md</code>.
          </p>
        </section>
      </div>
    </>
  )
}
