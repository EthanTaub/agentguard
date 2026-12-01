import Link from 'next/link'
import { PageHeader } from '@/components/page-header'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Check } from 'lucide-react'

export const metadata = { title: 'Pricing — AgentGuard' }

const tiers = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    description: 'Community use for side projects and early experiments.',
    features: [
      'Evaluate API with shared rate limits',
      'Community support',
      'Short audit-log retention',
      'Default policy templates',
    ],
    cta: 'Current plan',
    href: '/settings',
    highlighted: false,
    note: 'No credit card. Ideal for local and staging smoke tests.',
  },
  {
    name: 'Pro',
    price: '$49',
    period: '/ month',
    description: 'For teams that need API keys, retention, and a clear upgrade path.',
    features: [
      'Dedicated API keys per workspace',
      'Longer log retention (e.g. 90 days)',
      'Higher evaluate rate limits',
      'Email support',
      'Stripe Checkout (when billing is enabled)',
    ],
    cta: 'Upgrade with Stripe',
    href: '#billing-note',
    highlighted: true,
    note: 'Checkout uses STRIPE_PRICE_ID env placeholders — see docs/BILLING.md.',
  },
  {
    name: 'Business',
    price: 'Custom',
    period: '',
    description: 'Procurement-ready path for larger orgs after a successful pilot.',
    features: [
      'Everything in Pro',
      'SSO (roadmap)',
      'Signed DPA (see docs/legal/DPA.md)',
      'Custom retention & subprocessors list',
      'Pilot → paid conversion support',
    ],
    cta: 'Start a pilot',
    href: '#pilot-note',
    highlighted: false,
    note: 'Use docs/PILOT.md as the one-page offer template.',
  },
] as const

export default function PricingPage() {
  return (
    <>
      <PageHeader
        title="Pricing"
        description="Simple tiers for the AgentGuard MVP — Free, Pro, and Business."
      />
      <div className="px-6 py-8 md:px-10">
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
                {tier.highlighted && (
                  <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                    Recommended
                  </span>
                )}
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
          id="billing-note"
          className="mt-10 scroll-mt-8 rounded-lg border border-border bg-card px-5 py-4"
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

        <section
          id="pilot-note"
          className="mt-4 scroll-mt-8 rounded-lg border border-border bg-card px-5 py-4"
        >
          <h2 className="text-sm font-medium">Business pilots</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Send the one-page offer in <code className="font-mono text-foreground">docs/PILOT.md</code>{' '}
            (scope, 2-week window, success metrics). Legal templates live under{' '}
            <code className="font-mono text-foreground">docs/legal/</code>. Under-18 founders should
            involve a parent/guardian for real contracts — see{' '}
            <code className="font-mono text-foreground">docs/FOUNDERS.md</code>.
          </p>
        </section>
      </div>
    </>
  )
}
