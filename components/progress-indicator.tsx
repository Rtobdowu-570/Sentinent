'use client'

import { memo, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Globe, Newspaper, PenLine } from 'lucide-react'
import { cn } from '@/lib/utils'

export type ProgressStage = 'scraping' | 'analyzing' | 'generating' | 'complete'

const STAGES = [
  { id: 'scraping', label: 'Reading the website', icon: Globe, color: 'bg-hl-site' },
  { id: 'analyzing', label: 'Checking news and LinkedIn', icon: Newspaper, color: 'bg-hl-news' },
  { id: 'generating', label: 'Drafting the email', icon: PenLine, color: 'bg-hl-social' },
] as const

const LOG: Record<Exclude<ProgressStage, 'complete'>, string[]> = {
  scraping: ['Fetching homepage', 'Reading about page', 'Extracting company details'],
  analyzing: ['Searching the last 90 days of news', 'Looking up open roles', 'Ranking facts by recency'],
  generating: ['Choosing the opening fact', 'Writing subject line', 'Writing body'],
}

interface ProgressIndicatorProps {
  currentStage: ProgressStage
  url?: string
}

const ProgressIndicator = memo(function ProgressIndicator({ currentStage, url }: ProgressIndicatorProps) {
  const currentIndex = currentStage === 'complete' ? STAGES.length : STAGES.findIndex((s) => s.id === currentStage)
  const [elapsed, setElapsed] = useState(0)
  const [logIndex, setLogIndex] = useState(0)

  useEffect(() => {
    const start = Date.now()
    const id = setInterval(() => setElapsed((Date.now() - start) / 1000), 100)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    setLogIndex(0)
    if (currentStage === 'complete') return
    const id = setInterval(() => setLogIndex((i) => Math.min(i + 1, 2)), 700)
    return () => clearInterval(id)
  }, [currentStage])

  const line = currentStage !== 'complete' ? LOG[currentStage][logIndex] : 'Done'
  let host = url
  try {
    if (url) host = new URL(url).hostname.replace(/^www\./, '')
  } catch {}

  return (
    <div
      className="overflow-hidden rounded-3xl border border-white/10 bg-[hsl(222_55%_13%)] text-[hsl(220_25%_94%)]"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center justify-between gap-4 border-b border-white/10 px-6 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="relative flex h-2.5 w-2.5 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-hl-news opacity-70" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-hl-news" />
          </span>
          <span className="truncate text-sm text-white/70">Researching {host}</span>
        </div>
        <span className="font-display text-2xl font-semibold tabular-nums tracking-tight">{elapsed.toFixed(1)}s</span>
      </div>

      <ol className="grid gap-px bg-white/10 sm:grid-cols-3">
        {STAGES.map((s, i) => {
          const status = i < currentIndex ? 'done' : i === currentIndex ? 'active' : 'pending'
          const Icon = s.icon
          return (
            <li key={s.id} className="relative bg-[hsl(222_55%_13%)] px-6 py-5">
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    'grid h-8 w-8 place-items-center rounded-full transition-colors duration-500',
                    status === 'pending' ? 'bg-white/10 text-white/40' : `${s.color} text-hl-ink`
                  )}
                >
                  {status === 'done' ? <Check className="h-4 w-4" strokeWidth={3} /> : <Icon className="h-4 w-4" />}
                </span>
                <span className={cn('text-sm transition-opacity', status === 'pending' ? 'opacity-40' : 'opacity-100')}>
                  {s.label}
                </span>
              </div>
              <div className="absolute inset-x-0 bottom-0 h-[3px] bg-white/5">
                <motion.div
                  className={cn('h-full', s.color)}
                  initial={{ width: 0 }}
                  animate={{ width: status === 'done' ? '100%' : status === 'active' ? '70%' : '0%' }}
                  transition={{ duration: status === 'active' ? 2.4 : 0.4, ease: 'easeOut' }}
                />
              </div>
            </li>
          )
        })}
      </ol>

      <div className="h-12 overflow-hidden px-6 py-3.5 text-sm text-white/60">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={line}
            initial={{ y: 14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -14, opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            {line}…
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  )
})

export default ProgressIndicator
