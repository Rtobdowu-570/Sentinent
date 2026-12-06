'use client'

import Link from 'next/link'
import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { Magnetic } from '@/components/motion/magnetic'
import { Brand } from '@/components/brand'

export function Closing() {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const wdth = useTransform(scrollYProgress, [0, 0.8], [62, 100])
  const tracking = useTransform(scrollYProgress, [0, 0.8], ['0.02em', '-0.05em'])
  const fontVariationSettings = useTransform(wdth, (w) => `'wdth' ${w}, 'opsz' 96`)

  return (
    <footer ref={ref} className="relative overflow-hidden bg-foreground px-4 pb-10 pt-28 text-background sm:px-6 sm:pt-36">
      <div className="mx-auto max-w-6xl">
        <motion.p
          style={reduce ? undefined : { fontVariationSettings, letterSpacing: tracking }}
          className="font-display text-[clamp(3.5rem,13vw,11rem)] font-semibold leading-[0.85]"
        >
          Write the
          <br />
          first one.
        </motion.p>

        <div className="mt-14 flex flex-wrap items-center gap-8">
          <Magnetic strength={0.4}>
            <Link
              href="/sign-up"
              className="grid h-36 w-36 place-items-center rounded-full bg-hl-social text-center font-display text-lg font-semibold leading-tight text-hl-ink transition-transform hover:scale-105 active:scale-95"
            >
              Start
              <br />
              free
            </Link>
          </Magnetic>
          <p className="max-w-[30ch] text-lg text-background/70">
            Five researches a month on the free plan. No card needed.
          </p>
        </div>

        <div className="mt-28 flex flex-col gap-6 border-t border-background/15 pt-8 text-sm text-background/60 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-background [&_span]:text-background">
            <Brand />
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
            <a href="#how" className="hover:text-background">How it works</a>
            <a href="#pricing" className="hover:text-background">Pricing</a>
            <Link href="/sign-in" className="hover:text-background">Sign in</Link>
          </nav>
          <p>© {new Date().getFullYear()} Sentinent</p>
        </div>
      </div>
    </footer>
  )
}
