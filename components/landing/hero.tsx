'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { LiveDemo } from './live-demo'
import { Magnetic } from '@/components/motion/magnetic'
import { useAuth } from '@/components/auth-provider'

const EASE = [0.22, 1, 0.36, 1] as const

const LINES = [
  ['Paste', 'a', 'URL.'],
  ['Get', 'an', 'email'],
  ['worth', 'sending.'],
]

function normaliseUrl(raw: string) {
  const v = raw.trim()
  if (!v) return null
  const withProto = /^https?:\/\//i.test(v) ? v : `https://${v}`
  try {
    const u = new URL(withProto)
    return u.hostname.includes('.') ? u.toString() : null
  } catch {
    return null
  }
}

export function Hero() {
  const reduce = useReducedMotion()
  const router = useRouter()
  const { isSignedIn } = useAuth()
  const [value, setValue] = useState('')
  const [error, setError] = useState('')

  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const headlineY = useTransform(scrollYProgress, [0, 1], ['0%', '-30%'])
  const headlineOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0.15])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const url = normaliseUrl(value)
    if (!url) {
      setError('Enter a company website, like acme.com')
      return
    }
    const target = `/research?url=${encodeURIComponent(url)}`
    router.push(isSignedIn ? target : `/sign-up?redirect_url=${encodeURIComponent(target)}`)
  }

  let wordIndex = 0

  return (
    <section ref={ref} className="relative px-4 pb-24 pt-32 sm:px-6 sm:pt-40">
      <div className="mx-auto max-w-6xl">
        <motion.div style={reduce ? undefined : { y: headlineY, opacity: headlineOpacity }}>
          <h1 className="font-display text-[clamp(3.2rem,11.5vw,9.5rem)] font-semibold leading-[0.88] tracking-[-0.045em]">
            {LINES.map((line, li) => (
              <span key={li} className="block">
                {line.map((word) => {
                  const i = wordIndex++
                  return (
                    <span key={word + i} className="inline-block overflow-hidden pb-[0.08em] align-top">
                      <motion.span
                        className="inline-block"
                        initial={reduce ? false : { y: '105%', fontVariationSettings: "'wdth' 75, 'opsz' 96" }}
                        animate={{ y: '0%', fontVariationSettings: "'wdth' 100, 'opsz' 96" }}
                        transition={{
                          y: { duration: 0.9, ease: EASE, delay: 0.08 * i },
                          fontVariationSettings: { duration: 1.4, ease: EASE, delay: 0.3 + 0.08 * i },
                        }}
                      >
                        {word}
                      </motion.span>
                      {' '}
                    </span>
                  )
                })}
              </span>
            ))}
          </h1>
        </motion.div>

        <div className="mt-10 grid items-end gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] md:gap-16">
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.7 }}
            className="max-w-[34ch] text-lg leading-relaxed text-foreground/70 sm:text-xl"
          >
            Sentinent reads the company’s site, its last 90 days of news and its LinkedIn, then
            drafts a first email where every line points back to something real.
          </motion.p>

          <motion.form
            onSubmit={submit}
            noValidate
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.85 }}
            className="w-full"
          >
            <label htmlFor="hero-url" className="mb-2 block text-sm text-foreground/60">
              Try it with a prospect’s website
            </label>
            <div className="group flex items-center gap-1 rounded-full border border-foreground/15 bg-card p-1.5 pl-5 shadow-[0_10px_40px_-24px_hsl(var(--foreground)/0.5)] transition-[border-color,box-shadow] focus-within:border-accent focus-within:shadow-[0_0_0_4px_hsl(var(--accent)/0.15)]">
              <input
                id="hero-url"
                inputMode="url"
                autoComplete="url"
                placeholder="acme.com"
                value={value}
                onChange={(e) => {
                  setValue(e.target.value)
                  setError('')
                }}
                aria-invalid={!!error}
                aria-describedby={error ? 'hero-url-error' : undefined}
                className="min-w-0 flex-1 bg-transparent py-2 text-base outline-none placeholder:text-foreground/35"
              />
              <Magnetic strength={0.25}>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-medium text-accent-foreground transition-transform active:scale-95"
                >
                  Draft my email
                  <ArrowRight className="h-4 w-4 transition-transform group-focus-within:translate-x-0.5" aria-hidden="true" />
                </button>
              </Magnetic>
            </div>
            <p id="hero-url-error" role="alert" className="mt-2 h-5 pl-5 text-sm text-destructive">
              {error}
            </p>
          </motion.form>
        </div>

        <motion.div
          id="demo"
          className="mt-14 scroll-mt-28"
          initial={reduce ? false : { opacity: 0, y: 60, rotateX: 12, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
          transition={{ duration: 1.2, ease: EASE, delay: 1 }}
          style={{ transformPerspective: 1400 }}
        >
          <LiveDemo />
        </motion.div>
      </div>
    </section>
  )
}
