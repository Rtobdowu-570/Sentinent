'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Loader2 } from 'lucide-react'
import { Brand } from '@/components/brand'
import { ThemeSwitch } from '@/components/theme-switch'
import { useAuth } from '@/components/auth-provider'
import { DEMO_USER } from '@/lib/mock-session'

const EASE = [0.22, 1, 0.36, 1] as const

function safeRedirect(raw: string | null) {
  return raw && raw.startsWith('/') && !raw.startsWith('//') ? raw : '/dashboard'
}

const LINES = [
  { text: 'Congrats on the Rotterdam hub.', hl: 'hl-news' },
  { text: 'Fourteen ports on cold-chain routes', hl: 'hl-site' },
  { text: 'and six planners joining this quarter.', hl: 'hl-social' },
]

function SidePanel() {
  const reduce = useReducedMotion()
  return (
    <div className="relative hidden overflow-hidden bg-[hsl(222_55%_13%)] p-12 text-[hsl(220_25%_94%)] lg:flex lg:flex-col lg:justify-end">
      <div className="absolute inset-0 opacity-[0.07] [background-image:radial-gradient(hsl(0_0%_100%)_1px,transparent_1px)] [background-size:22px_22px]" />
      <div className="relative font-display text-[clamp(2rem,3vw,3rem)] font-semibold leading-[1.08] tracking-[-0.035em]">
        {LINES.map((l, i) => (
          <motion.p
            key={l.text}
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.2 + i * 0.15 }}
          >
            <motion.span
              className={`hl ${l.hl} text-hl-ink`}
              initial={reduce ? false : ({ '--hl-progress': '0%' } as any)}
              animate={{ '--hl-progress': '100%' } as any}
              transition={{ duration: 0.7, ease: EASE, delay: 0.9 + i * 0.35 }}
            >
              {l.text}
            </motion.span>
          </motion.p>
        ))}
      </div>
      <p className="relative mt-10 max-w-[40ch] text-white/60">
        Every line of a Sentinent draft is tied to something it read. Sign in to write your own.
      </p>
    </div>
  )
}

export function AuthScreen({ mode }: { mode: 'sign-in' | 'sign-up' }) {
  const { signIn } = useAuth()
  const router = useRouter()
  const params = useSearchParams()
  const redirect = safeRedirect(params.get('redirect_url'))

  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState<'form' | 'demo' | null>(null)

  const go = async (e: string, n: string | undefined, which: 'form' | 'demo') => {
    setBusy(which)
    setError('')
    const res = await signIn(e, n)
    if (!res.ok) {
      setError(res.error)
      setBusy(null)
      return
    }
    router.replace(redirect)
  }

  const isSignUp = mode === 'sign-up'
  const swapHref = `${isSignUp ? '/sign-in' : '/sign-up'}${params.get('redirect_url') ? `?redirect_url=${encodeURIComponent(redirect)}` : ''}`

  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="flex flex-col px-6 py-6 sm:px-12">
        <div className="flex items-center justify-between">
          <Brand />
          <ThemeSwitch />
        </div>

        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-16">
          <AnimatePresence mode="wait">
            <motion.div
              key={mode}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.45, ease: EASE }}
            >
              <h1 className="font-display text-5xl font-semibold leading-[0.95] tracking-[-0.04em]">
                {isSignUp ? 'Create your account' : 'Welcome back'}
              </h1>
              <p className="mt-3 text-foreground/65">
                {isSignUp ? 'Five free researches a month. No card needed.' : 'Sign in to pick up where you left off.'}
              </p>

              <form
                className="mt-10 space-y-4"
                noValidate
                onSubmit={(e) => {
                  e.preventDefault()
                  go(email, isSignUp ? name : undefined, 'form')
                }}
              >
                {isSignUp && (
                  <div>
                    <label htmlFor="name" className="mb-1.5 block text-sm font-medium">
                      Name
                    </label>
                    <input
                      id="name"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Morgan"
                      className="h-12 w-full rounded-xl border border-input bg-card px-4 outline-none transition-[border-color,box-shadow] placeholder:text-foreground/35 focus:border-accent focus:shadow-[0_0_0_4px_hsl(var(--accent)/0.15)]"
                    />
                  </div>
                )}
                <div>
                  <label htmlFor="email" className="mb-1.5 block text-sm font-medium">
                    Work email
                  </label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      setError('')
                    }}
                    placeholder="you@company.com"
                    aria-invalid={!!error}
                    aria-describedby={error ? 'auth-error' : 'auth-note'}
                    className="h-12 w-full rounded-xl border border-input bg-card px-4 outline-none transition-[border-color,box-shadow] placeholder:text-foreground/35 focus:border-accent focus:shadow-[0_0_0_4px_hsl(var(--accent)/0.15)] aria-[invalid=true]:border-destructive"
                  />
                  {error ? (
                    <p id="auth-error" role="alert" className="mt-2 text-sm text-destructive">
                      {error}
                    </p>
                  ) : (
                    <p id="auth-note" className="mt-2 text-sm text-foreground/55">
                      Demo mode: any email signs you in. There is no password.
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={!!busy}
                  className="group inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-foreground font-medium text-background transition-transform active:scale-[0.98] disabled:opacity-60"
                >
                  {busy === 'form' ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <>
                      {isSignUp ? 'Create account' : 'Sign in'}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </>
                  )}
                </button>
              </form>

              <div className="my-6 flex items-center gap-3 text-xs text-foreground/45">
                <span className="h-px flex-1 bg-foreground/10" />
                or
                <span className="h-px flex-1 bg-foreground/10" />
              </div>

              <button
                type="button"
                disabled={!!busy}
                onClick={() => go(DEMO_USER.email, DEMO_USER.name, 'demo')}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-foreground/15 font-medium transition-colors hover:bg-foreground/5 disabled:opacity-60"
              >
                {busy === 'demo' ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : 'Continue with the demo account'}
              </button>

              <p className="mt-8 text-sm text-foreground/60">
                {isSignUp ? 'Already have an account?' : 'New to Sentinent?'}{' '}
                <Link href={swapHref} className="font-medium text-foreground underline decoration-accent decoration-2 underline-offset-4">
                  {isSignUp ? 'Sign in' : 'Create an account'}
                </Link>
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <SidePanel />
    </div>
  )
}
