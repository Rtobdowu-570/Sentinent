'use client'

import Link from 'next/link'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

const PLANS = [
  {
    name: 'Starter',
    price: '$0',
    period: 'forever',
    who: 'For trying it on a few prospects',
    features: ['5 researches a month', 'Email drafts', 'Research history'],
    cta: 'Start free',
    href: '/sign-up',
  },
  {
    name: 'Professional',
    price: '$29',
    period: 'per month',
    who: 'For people who send outreach every week',
    features: ['100 researches a month', 'News and LinkedIn signals', 'Tags, favourites and export'],
    cta: 'Start 14-day trial',
    href: '/sign-up?plan=pro',
    featured: true,
  },
  {
    name: 'Team',
    price: 'Custom',
    period: 'billed yearly',
    who: 'For sales and recruiting teams',
    features: ['Unlimited researches', 'Shared history', 'API access and SSO'],
    cta: 'Talk to us',
    href: 'mailto:sales@sentinent.app',
  },
]

export function Pricing() {
  const [hover, setHover] = useState<number | null>(null)

  return (
    <section id="pricing" className="scroll-mt-24 px-4 py-28 sm:px-6 sm:py-36">
      <div className="mx-auto max-w-6xl">
        <h2 className="max-w-[16ch] font-display text-[clamp(2.5rem,5.5vw,4.75rem)] font-semibold leading-[0.95] tracking-[-0.04em]">
          Pay for the emails, not the seats.
        </h2>

        <ul className="mt-14 border-t border-foreground/15" onPointerLeave={() => setHover(null)}>
          {PLANS.map((p, i) => (
            <li key={p.name} className="relative border-b border-foreground/15" onPointerEnter={() => setHover(i)}>
              {hover === i && (
                <motion.div
                  layoutId="pricing-hover"
                  className="absolute inset-0 -z-10 rounded-2xl bg-foreground/[0.04]"
                  transition={{ type: 'spring', stiffness: 400, damping: 36 }}
                />
              )}
              <div className="grid gap-6 px-2 py-8 sm:px-4 md:grid-cols-[minmax(0,14rem)_minmax(0,12rem)_minmax(0,1fr)_auto] md:items-center md:gap-10">
                <div>
                  <h3 className="font-display text-2xl font-semibold tracking-tight">
                    {p.featured ? <span className="hl hl-news dark:text-hl-ink">{p.name}</span> : p.name}
                  </h3>
                  <p className="mt-1 text-sm text-foreground/60">{p.who}</p>
                </div>
                <p>
                  <span className="font-display text-5xl font-semibold tracking-tight">{p.price}</span>
                  <span className="ml-2 text-sm text-foreground/55">{p.period}</span>
                </p>
                <ul className="grid gap-1.5 text-sm text-foreground/75">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-accent" aria-hidden="true" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href={p.href}
                  className={cn(
                    'inline-flex justify-center rounded-full px-5 py-3 text-sm font-medium transition-transform hover:scale-[1.03] active:scale-[0.98]',
                    p.featured
                      ? 'bg-accent text-accent-foreground'
                      : 'border border-foreground/20 hover:bg-foreground hover:text-background'
                  )}
                >
                  {p.cta}
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
