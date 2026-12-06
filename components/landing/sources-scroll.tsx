'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion'
import { Globe, Linkedin, Newspaper } from 'lucide-react'
import { cn } from '@/lib/utils'

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

function useDesktop() {
  const [desktop, setDesktop] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 900px)')
    const update = () => setDesktop(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])
  return desktop
}

/* ---------- panel visuals ---------- */

function SiteVisual() {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-foreground/10 bg-card p-5">
      <div className="mb-4 flex gap-1.5" aria-hidden="true">
        <span className="h-2 w-2 rounded-full bg-foreground/15" />
        <span className="h-2 w-2 rounded-full bg-foreground/15" />
        <span className="h-2 w-2 rounded-full bg-foreground/15" />
      </div>
      <div className="space-y-2.5" aria-hidden="true">
        <div className="h-5 w-2/3 rounded bg-foreground/15" />
        <div className="h-2.5 w-full rounded bg-foreground/10" />
        <div className="h-2.5 w-11/12 rounded bg-foreground/10" />
        <div className="h-2.5 w-4/5 rounded bg-foreground/10" />
        <div className="grid grid-cols-3 gap-2 pt-3">
          <div className="h-14 rounded-lg bg-foreground/[0.07]" />
          <div className="h-14 rounded-lg bg-foreground/[0.07]" />
          <div className="h-14 rounded-lg bg-foreground/[0.07]" />
        </div>
      </div>
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 h-16 bg-gradient-to-b from-transparent via-hl-site/50 to-transparent"
        animate={{ top: ['-20%', '100%'] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
      />
      <div className="mt-5 flex flex-wrap gap-2 text-xs">
        {['Logistics', '200–500 people', 'Rotterdam, NL'].map((c) => (
          <span key={c} className="rounded-full bg-hl-site px-2.5 py-1 font-medium text-hl-ink">
            {c}
          </span>
        ))}
      </div>
    </div>
  )
}

function NewsVisual({ progress }: { progress: MotionValue<number> }) {
  const spread = useTransform(progress, [0, 1], [0, 1])
  const clippings = [
    { h: 'Opens Rotterdam cold-chain hub', d: '12 days ago' },
    { h: 'Signs three-year deal with grocery chain', d: '41 days ago' },
    { h: 'Names new head of operations', d: '77 days ago' },
  ]
  return (
    <div className="relative h-64">
      {clippings.map((c, i) => (
        <Clipping key={c.h} index={i} spread={spread} {...c} />
      ))}
    </div>
  )
}

function Clipping({ h, d, index, spread }: { h: string; d: string; index: number; spread: MotionValue<number> }) {
  const rotate = useTransform(spread, [0, 1], [0, (index - 1) * 5])
  const y = useTransform(spread, [0, 1], [index * 8, index * 70])
  const x = useTransform(spread, [0, 1], [index * 6, (index - 1) * 18])
  return (
    <motion.div
      style={{ rotate, y, x, zIndex: 3 - index }}
      className="absolute inset-x-0 top-0 rounded-2xl border border-foreground/10 bg-card p-4 shadow-[0_18px_40px_-24px_hsl(var(--foreground)/0.45)]"
    >
      <p className="text-xs text-foreground/50">{d}</p>
      <p className="mt-1 font-display text-lg font-semibold leading-tight tracking-tight">
        {index === 0 ? <span className="hl hl-news">{h}</span> : h}
      </p>
    </motion.div>
  )
}

function SocialVisual({ progress }: { progress: MotionValue<number> }) {
  const [count, setCount] = useState(0)
  const n = useTransform(progress, [0.1, 0.8], [0, 6])
  useMotionValueEvent(n, 'change', (v) => setCount(Math.max(0, Math.min(6, Math.round(v)))))
  return (
    <div className="rounded-2xl border border-foreground/10 bg-card p-5">
      <div className="flex items-baseline gap-3">
        <span className="font-display text-7xl font-semibold tabular-nums tracking-tight">{count}</span>
        <span className="text-foreground/60">open roles for route planners</span>
      </div>
      <div className="mt-5 space-y-2">
        {['Senior route planner', 'Route planner, cold chain', 'Planning lead, Benelux'].map((r, i) => (
          <div key={r} className="flex items-center justify-between rounded-xl bg-foreground/[0.05] px-3 py-2.5 text-sm">
            <span>{r}</span>
            <span className={cn('rounded-full px-2 py-0.5 text-xs text-hl-ink', i === 0 ? 'bg-hl-social' : 'bg-hl-social/50')}>
              {i === 0 ? 'Posted this week' : 'Open'}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ---------- section ---------- */

const PANELS = [
  {
    key: 'site',
    icon: Globe,
    word: 'The website',
    hl: 'hl-site',
    copy: 'What they sell, who they sell to, how big they are and where. Pulled from the homepage, about page and product pages.',
  },
  {
    key: 'news',
    icon: Newspaper,
    word: 'The news',
    hl: 'hl-news',
    copy: 'Launches, funding, hires and deals from the last 90 days. The freshest story usually becomes your opening line.',
  },
  {
    key: 'social',
    icon: Linkedin,
    word: 'LinkedIn',
    hl: 'hl-social',
    copy: 'Open roles and recent posts. Hiring tells you what is about to hurt, which is the best reason to write.',
  },
] as const

function PanelBody({ panel, progress }: { panel: (typeof PANELS)[number]; progress: MotionValue<number> }) {
  const Icon = panel.icon
  return (
    <div className="grid h-full items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
      <div>
        <Icon className="mb-6 h-7 w-7 text-foreground/50" aria-hidden="true" />
        <h3 className="font-display text-[clamp(3rem,7vw,6.5rem)] font-semibold leading-[0.9] tracking-[-0.04em]">
          <span className={cn('hl', panel.hl, 'dark:text-hl-ink')}>{panel.word}</span>
        </h3>
        <p className="mt-6 max-w-[38ch] text-lg leading-relaxed text-foreground/70">{panel.copy}</p>
      </div>
      <div>
        {panel.key === 'site' && <SiteVisual />}
        {panel.key === 'news' && <NewsVisual progress={progress} />}
        {panel.key === 'social' && <SocialVisual progress={progress} />}
      </div>
    </div>
  )
}

function Intro() {
  return (
    <div className="flex h-full flex-col justify-center">
      <h2 className="max-w-[12ch] font-display text-[clamp(2.75rem,6vw,5.5rem)] font-semibold leading-[0.92] tracking-[-0.04em]">
        Three places it looks before writing a word.
      </h2>
      <p className="mt-6 max-w-[36ch] text-lg text-foreground/65">
        Each source has its own highlighter, so you can see exactly where every sentence came from.
      </p>
    </div>
  )
}

function VerticalSources() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const p1 = useTransform(scrollYProgress, [0.15, 0.35], [0, 1])
  const p2 = useTransform(scrollYProgress, [0.4, 0.6], [0, 1])
  const p3 = useTransform(scrollYProgress, [0.65, 0.85], [0, 1])
  const progresses = [p1, p2, p3]
  return (
    <section id="sources" ref={ref} className="scroll-mt-24 px-4 py-24 sm:px-6">
      <div className="mx-auto max-w-6xl space-y-24">
        <Intro />
        {PANELS.map((p, i) => (
          <PanelBody key={p.key} panel={p} progress={progresses[i]} />
        ))}
      </div>
    </section>
  )
}

function HorizontalSources() {
  const sectionRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const [distance, setDistance] = useState(0)

  useIsoLayoutEffect(() => {
    if (!trackRef.current) return
    const measure = () => {
      if (!trackRef.current) return
      setDistance(Math.max(0, trackRef.current.scrollWidth - window.innerWidth))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(trackRef.current)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] })
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 })
  const x = useTransform(smooth, [0, 1], [0, -distance])
  const bar = useTransform(smooth, [0, 1], ['0%', '100%'])

  // Per-panel progress, used by the visuals (0 when the panel arrives, 1 when centred)
  const p1 = useTransform(smooth, [0.05, 0.3], [0, 1])
  const p2 = useTransform(smooth, [0.35, 0.62], [0, 1])
  const p3 = useTransform(smooth, [0.65, 0.95], [0, 1])
  const progresses = [p1, p2, p3]

  return (
    <section id="sources" ref={sectionRef} className="relative" style={{ height: `calc(100vh + ${distance}px)` }}>
      <div className="sticky top-0 flex h-screen items-center overflow-hidden">
        <motion.div ref={trackRef} style={{ x }} className="flex h-[70vh] w-max gap-[8vw] pl-[max(1.5rem,calc((100vw-72rem)/2))] pr-[10vw]">
          <div className="w-[38vw] shrink-0">
            <Intro />
          </div>
          {PANELS.map((p, i) => (
            <div key={p.key} className="w-[72vw] max-w-[68rem] shrink-0">
              <PanelBody panel={p} progress={progresses[i]} />
            </div>
          ))}
        </motion.div>

        <div className="absolute inset-x-0 bottom-10 mx-auto flex max-w-6xl items-center gap-4 px-6" aria-hidden="true">
          <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-foreground/10">
            <motion.div style={{ width: bar }} className="h-full rounded-full bg-foreground" />
          </div>
        </div>
      </div>
    </section>
  )
}

export function SourcesScroll() {
  const desktop = useDesktop()
  const reduce = useReducedMotion()
  return desktop && !reduce ? <HorizontalSources /> : <VerticalSources />
}
