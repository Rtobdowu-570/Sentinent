'use client'

import { useEffect, useRef, useState } from 'react'
import { animate, motion, useInView, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from 'framer-motion'
import { RotateCcw } from 'lucide-react'
import { cn } from '@/lib/utils'

const STEPS = [
  { at: 0, title: 'Reads the site', body: 'Homepage, about and product pages, with a headless browser for sites that need JavaScript.' },
  { at: 7, title: 'Searches the news', body: 'Everything published about the company in the last 90 days.' },
  { at: 13, title: 'Checks LinkedIn', body: 'Open roles, headcount and recent posts.' },
  { at: 18, title: 'Picks the strongest facts', body: 'Ranks what it found by how recent and how specific it is.' },
  { at: 23, title: 'Drafts the email', body: 'A subject and a short body that open with the best fact.' },
  { at: 30, title: 'Hands it to you', body: 'Edit, copy, tag and save it to your history.' },
]

const TOTAL = 30

export function Timeline() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { amount: 0.5, once: true })
  const reduce = useReducedMotion()
  const time = useMotionValue(reduce ? TOTAL : 0)
  const [now, setNow] = useState(reduce ? TOTAL : 0)
  const left = useTransform(time, [0, TOTAL], ['0%', '100%'])

  useMotionValueEvent(time, 'change', (v) => setNow(v))

  const play = () => {
    time.set(0)
    return animate(time, TOTAL, { duration: 5.5, ease: [0.45, 0, 0.2, 1] })
  }

  useEffect(() => {
    if (!inView || reduce) return
    const controls = play()
    return () => controls.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduce])

  return (
    <section id="how" className="scroll-mt-24 px-4 py-28 sm:px-6 sm:py-36">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="max-w-[14ch] font-display text-[clamp(2.5rem,5.5vw,4.75rem)] font-semibold leading-[0.95] tracking-[-0.04em]">
            Thirty seconds, start to finish.
          </h2>
          <button
            type="button"
            onClick={() => play()}
            className="inline-flex items-center gap-2 rounded-full border border-foreground/15 px-4 py-2 text-sm transition-colors hover:bg-foreground/5"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Replay
          </button>
        </div>

        <div ref={ref} className="mt-16">
          {/* ruler */}
          <div className="relative h-16" aria-hidden="true">
            <div className="absolute inset-x-0 top-1/2 h-px bg-foreground/15" />
            <motion.div style={{ width: left }} className="absolute left-0 top-1/2 h-[3px] -translate-y-px rounded-full bg-accent" />
            {Array.from({ length: TOTAL + 1 }).map((_, i) => (
              <span
                key={i}
                className={cn(
                  'absolute top-1/2 w-px -translate-y-1/2 bg-foreground/25',
                  i % 5 === 0 ? 'h-4' : 'h-2'
                )}
                style={{ left: `${(i / TOTAL) * 100}%` }}
              />
            ))}
            <motion.div style={{ left }} className="absolute top-0 -translate-x-1/2">
              <span className="block rounded-full bg-foreground px-2.5 py-1 text-xs font-medium tabular-nums text-background">
                {now.toFixed(1)}s
              </span>
            </motion.div>
          </div>

          <ol className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {STEPS.map((s) => {
              const reached = now >= s.at
              return (
                <li key={s.title} className="relative pl-5">
                  <span
                    className={cn(
                      'absolute left-0 top-1.5 h-[calc(100%-0.375rem)] w-[3px] rounded-full transition-colors duration-500',
                      reached ? 'bg-accent' : 'bg-foreground/10'
                    )}
                  />
                  <p className="text-sm tabular-nums text-foreground/50">{s.at}s</p>
                  <h3
                    className={cn(
                      'mt-1 font-display text-2xl font-semibold tracking-tight transition-opacity duration-500',
                      reached ? 'opacity-100' : 'opacity-35'
                    )}
                  >
                    {s.title}
                  </h3>
                  <p className={cn('mt-2 max-w-[34ch] text-foreground/65 transition-opacity duration-500', reached ? 'opacity-100' : 'opacity-40')}>
                    {s.body}
                  </p>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}
