'use client'

import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'

const ROLES = [
  { word: 'sales reps', hl: 'hl-site' },
  { word: 'recruiters', hl: 'hl-news' },
  { word: 'founders', hl: 'hl-social' },
  { word: 'agencies', hl: 'hl-site' },
  { word: 'investors', hl: 'hl-news' },
]

export function Audience() {
  const reduce = useReducedMotion()
  const [i, setI] = useState(0)

  useEffect(() => {
    if (reduce) return
    const id = setInterval(() => setI((n) => (n + 1) % ROLES.length), 2200)
    return () => clearInterval(id)
  }, [reduce])

  const role = ROLES[i]

  return (
    <section className="border-y border-foreground/10 px-4 py-28 sm:px-6 sm:py-36">
      <p className="mx-auto max-w-6xl font-display text-[clamp(2.2rem,5.2vw,4.5rem)] font-medium leading-[1.05] tracking-[-0.035em]">
        Built for{' '}
        <span className="relative inline-grid overflow-hidden align-bottom">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={role.word}
              initial={{ y: '100%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              exit={{ y: '-100%', opacity: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className={`hl ${role.hl} dark:text-hl-ink`}
            >
              {role.word}
            </motion.span>
          </AnimatePresence>
        </span>{' '}
        <span className="text-foreground/45">
          who would rather send ten emails that get answered than a hundred that don’t.
        </span>
      </p>
    </section>
  )
}
