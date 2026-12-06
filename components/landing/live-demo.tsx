'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion'
import { Check, Globe, Linkedin, Newspaper } from 'lucide-react'
import { SCENARIOS, SOURCE_LABEL, type Source } from './demo-data'
import { cn } from '@/lib/utils'

// Timeline (ms from the start of a scenario)
const URL_TYPE_END = 1100
const FACT_AT: Record<Source, number> = { site: 1400, news: 2000, social: 2600 }
const DRAFT_START = 3200
const CHARS_PER_MS = 0.075
const SWEEP_MS = 550
const HOLD_MS = 4200

const SOURCE_ICON: Record<Source, typeof Globe> = { site: Globe, news: Newspaper, social: Linkedin }
const SOURCE_ORDER: Source[] = ['site', 'news', 'social']

function useScenarioClock(index: number, paused: boolean, total: number) {
  const reduce = useReducedMotion()
  const [t, setT] = useState(0)
  const startRef = useRef<number | null>(null)
  const elapsedRef = useRef(0)

  useEffect(() => {
    elapsedRef.current = 0
    startRef.current = null
    setT(reduce ? total : 0)
  }, [index, reduce, total])

  useEffect(() => {
    if (reduce || paused) {
      startRef.current = null
      return
    }
    let raf = 0
    const tick = (now: number) => {
      if (startRef.current === null) startRef.current = now - elapsedRef.current
      elapsedRef.current = now - startRef.current
      setT(elapsedRef.current)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [paused, reduce, index])

  return { t, reduce }
}

export function LiveDemo() {
  const [index, setIndex] = useState(0)
  const [hovered, setHovered] = useState(false)
  const [focusSrc, setFocusSrc] = useState<Source | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const inView = useInView(rootRef, { amount: 0.3 })

  const s = SCENARIOS[index]
  const bodyLength = useMemo(() => s.sentences.reduce((n, x) => n + x.text.length, 0), [s])
  const draftEnd = DRAFT_START + bodyLength / CHARS_PER_MS
  const sceneEnd = draftEnd + SWEEP_MS + HOLD_MS

  const { t, reduce } = useScenarioClock(index, hovered || !inView, sceneEnd)

  useEffect(() => {
    if (!reduce && t >= sceneEnd) setIndex((i) => (i + 1) % SCENARIOS.length)
  }, [t, sceneEnd, reduce])

  const urlChars = Math.min(s.url.length, Math.floor((t / URL_TYPE_END) * s.url.length))
  const typedChars = Math.max(0, Math.floor((t - DRAFT_START) * CHARS_PER_MS))
  const done = t >= draftEnd

  const status =
    t < URL_TYPE_END
      ? 'Waiting for a URL'
      : t < FACT_AT.news
        ? 'Reading the website'
        : t < FACT_AT.social
          ? 'Checking 90 days of news'
          : t < DRAFT_START
            ? 'Scanning LinkedIn'
            : !done
              ? 'Drafting the email'
              : `Done in ${s.seconds}s`

  // Work out where each sentence starts so we can type and highlight in order
  let cursor = 0
  const rendered = s.sentences.map((sentence, i) => {
    const start = cursor
    cursor += sentence.text.length
    const visible = sentence.text.slice(0, Math.max(0, Math.min(sentence.text.length, typedChars - start)))
    const finishedAt = DRAFT_START + cursor / CHARS_PER_MS
    const sweep = Math.min(1, Math.max(0, (t - finishedAt) / SWEEP_MS))
    return { ...sentence, visible, sweep, key: i, typing: typedChars > start && typedChars < cursor }
  })

  return (
    <div
      ref={rootRef}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => {
        setHovered(false)
        setFocusSrc(null)
      }}
      className="relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-[hsl(222_55%_13%)] text-[hsl(220_25%_94%)] shadow-[0_40px_120px_-40px_hsl(230_100%_30%/0.55)]"
    >
      {/* top bar */}
      <div className="flex flex-wrap items-center gap-3 border-b border-white/10 px-4 py-3 sm:px-6">
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
        </div>
        <div className="flex min-w-0 flex-1 items-center gap-2 rounded-full bg-white/[0.06] px-4 py-1.5 text-sm">
          <span className="text-white/40">https://</span>
          <span className="truncate">{s.url.slice(0, urlChars)}</span>
          {t < URL_TYPE_END + 300 && (
            <span className="h-4 w-px animate-pulse bg-white" aria-hidden="true" />
          )}
        </div>
        <div className="flex items-center gap-2 text-sm text-white/70" aria-live="polite">
          {done ? (
            <span className="grid h-5 w-5 place-items-center rounded-full bg-hl-social text-hl-ink">
              <Check className="h-3 w-3" strokeWidth={3} />
            </span>
          ) : (
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-hl-news opacity-70" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-hl-news" />
            </span>
          )}
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={status}
              initial={{ y: 8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -8, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {status}
            </motion.span>
          </AnimatePresence>
        </div>
      </div>

      <div className="grid gap-px bg-white/10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {/* Facts */}
        <div className="bg-[hsl(222_55%_13%)] p-5 sm:p-7">
          <p className="mb-4 text-sm text-white/50">What it found on {s.company}</p>
          <ul className="space-y-3">
            {SOURCE_ORDER.map((src) => {
              const Icon = SOURCE_ICON[src]
              const shown = t >= FACT_AT[src]
              const dimmed = focusSrc !== null && focusSrc !== src
              return (
                <motion.li
                  key={`${index}-${src}`}
                  initial={false}
                  animate={{
                    opacity: shown ? (dimmed ? 0.35 : 1) : 0,
                    y: shown ? 0 : 14,
                    scale: focusSrc === src ? 1.02 : 1,
                  }}
                  transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                  className={cn(
                    'relative rounded-2xl border border-white/10 bg-white/[0.04] p-4 pl-5',
                    focusSrc === src && 'border-white/25 bg-white/[0.08]'
                  )}
                >
                  <span
                    className={cn(
                      'absolute inset-y-3 left-0 w-1 rounded-r-full',
                      src === 'site' && 'bg-hl-site',
                      src === 'news' && 'bg-hl-news',
                      src === 'social' && 'bg-hl-social'
                    )}
                  />
                  <span className="mb-1.5 flex items-center gap-1.5 text-xs text-white/55">
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {SOURCE_LABEL[src]}
                  </span>
                  <span className="block text-[0.95rem] leading-snug">{s.facts[src]}</span>
                </motion.li>
              )
            })}
          </ul>
        </div>

        {/* Draft */}
        <div className="bg-[hsl(222_50%_15%)] p-5 sm:p-7">
          <p className="mb-4 text-sm text-white/50">Draft</p>
          <p className="mb-4 font-display text-xl font-semibold leading-tight tracking-tight sm:text-2xl">
            <motion.span
              key={`subject-${index}`}
              initial={{ opacity: 0, filter: 'blur(6px)' }}
              animate={{ opacity: t >= DRAFT_START ? 1 : 0, filter: t >= DRAFT_START ? 'blur(0px)' : 'blur(6px)' }}
              transition={{ duration: 0.5 }}
            >
              {s.subject}
            </motion.span>
          </p>
          <p className="min-h-[9.5rem] text-[1.02rem] leading-[1.75] text-white/90 sm:min-h-[8rem]">
            {rendered.map((r) =>
              r.src ? (
                <span
                  key={r.key}
                  onPointerEnter={() => setFocusSrc(r.src)}
                  onPointerLeave={() => setFocusSrc(null)}
                  className={cn(
                    'hl cursor-default transition-colors duration-200',
                    `hl-${r.src}`,
                    r.sweep > 0.55 && 'text-hl-ink',
                    focusSrc && focusSrc !== r.src && 'opacity-60'
                  )}
                  style={{ '--hl-progress': `${r.sweep * 100}%` } as React.CSSProperties}
                >
                  {r.visible}
                </span>
              ) : (
                <span key={r.key}>{r.visible}</span>
              )
            )}
            {!done && t >= DRAFT_START && (
              <span className="ml-0.5 inline-block h-[1.1em] w-[2px] translate-y-[3px] animate-pulse bg-hl-news" aria-hidden="true" />
            )}
          </p>
          <p className="mt-5 text-sm text-white/45">
            {done ? 'Hover a highlight to see which source it came from.' : ' '}
          </p>
        </div>
      </div>

      {/* scenario switcher */}
      <div className="flex items-center justify-between gap-4 border-t border-white/10 px-4 py-3 sm:px-6">
        <div className="flex gap-1.5" role="tablist" aria-label="Example companies">
          {SCENARIOS.map((sc, i) => (
            <button
              key={sc.url}
              role="tab"
              aria-selected={i === index}
              onClick={() => setIndex(i)}
              className={cn(
                'rounded-full px-3 py-1.5 text-xs transition-colors',
                i === index ? 'bg-white text-[hsl(222_55%_13%)]' : 'text-white/60 hover:bg-white/10 hover:text-white'
              )}
            >
              {sc.company}
            </button>
          ))}
        </div>
        <div className="hidden h-1 w-32 overflow-hidden rounded-full bg-white/10 sm:block" aria-hidden="true">
          <div
            className="h-full rounded-full bg-hl-news"
            style={{ width: `${Math.min(100, (t / sceneEnd) * 100)}%` }}
          />
        </div>
      </div>
    </div>
  )
}
