'use client'

import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Heart } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface RecentResearch {
  id: string
  companyName: string
  companyUrl: string
  generatedAt: string
  isFavorite: boolean
  tags: string[]
  emailSubject: string
}

const TILE = ['bg-hl-site', 'bg-hl-news', 'bg-hl-social']

function tileFor(name: string) {
  let h = 0
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return TILE[h % TILE.length]
}

function relative(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.round(diff / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins} min ago`
  const hrs = Math.round(mins / 60)
  if (hrs < 24) return `${hrs} h ago`
  const days = Math.round(hrs / 24)
  if (days < 7) return `${days} d ago`
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function RecentList({ items }: { items: RecentResearch[] }) {
  const reduce = useReducedMotion()
  return (
    <ul className="divide-y divide-foreground/10">
      {items.map((r, i) => (
        <motion.li
          key={r.id}
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.15 + i * 0.06, ease: [0.22, 1, 0.36, 1] }}
        >
          <Link
            href={`/history?id=${r.id}`}
            className="group -mx-3 flex items-center gap-4 rounded-2xl px-3 py-4 transition-colors hover:bg-foreground/[0.04]"
          >
            <span
              className={cn(
                'grid h-11 w-11 shrink-0 place-items-center rounded-xl font-display text-lg font-semibold text-hl-ink transition-transform duration-300 group-hover:-rotate-6',
                tileFor(r.companyName)
              )}
              aria-hidden="true"
            >
              {r.companyName.charAt(0)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2">
                <span className="truncate font-medium">{r.companyName}</span>
                {r.isFavorite && <Heart className="h-3.5 w-3.5 shrink-0 fill-hl-site text-hl-site" aria-label="Favourite" />}
                {r.tags.slice(0, 2).map((t) => (
                  <span key={t} className="hidden rounded-full bg-foreground/[0.06] px-2 py-0.5 text-xs text-foreground/65 sm:inline">
                    {t}
                  </span>
                ))}
              </span>
              <span className="mt-0.5 block truncate text-sm text-foreground/60">{r.emailSubject}</span>
            </span>
            <span className="hidden shrink-0 text-sm text-foreground/50 sm:block" suppressHydrationWarning>{relative(r.generatedAt)}</span>
            <ArrowUpRight
              className="h-4 w-4 shrink-0 text-foreground/40 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
              aria-hidden="true"
            />
          </Link>
        </motion.li>
      ))}
    </ul>
  )
}
