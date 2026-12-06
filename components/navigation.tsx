'use client'

import Link from 'next/link'
import { useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { Brand } from '@/components/brand'
import { ThemeSwitch } from '@/components/theme-switch'
import { UserMenu } from '@/components/user-menu'
import { useAuth } from '@/components/auth-provider'
import { cn } from '@/lib/utils'

const links = [
  { href: '#demo', label: 'Demo' },
  { href: '#sources', label: 'What it reads' },
  { href: '#how', label: 'How it works' },
  { href: '#pricing', label: 'Pricing' },
]

export default function Navigation() {
  const { isSignedIn } = useAuth()
  const { scrollY } = useScroll()
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0
    setScrolled(y > 24)
    setHidden(y > 400 && y > prev && !open)
  })

  return (
    <motion.header
      className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4"
      animate={{ y: hidden ? -96 : 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 30 }}
    >
      <nav
        aria-label="Main"
        className={cn(
          'mx-auto flex h-14 max-w-6xl items-center justify-between rounded-full pl-4 pr-2 transition-[background-color,box-shadow,border-color] duration-500',
          scrolled
            ? 'border border-foreground/10 bg-background/75 shadow-[0_10px_40px_-20px_hsl(var(--foreground)/0.35)] backdrop-blur-xl'
            : 'border border-transparent'
        )}
      >
        <Brand />

        <ul className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="group relative rounded-full px-3.5 py-2 text-sm text-foreground/70 transition-colors hover:text-foreground"
              >
                {l.label}
                <span className="absolute inset-x-3.5 bottom-1.5 h-[2px] origin-left scale-x-0 rounded-full bg-accent transition-transform duration-300 group-hover:scale-x-100" />
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-1.5 md:flex">
          <ThemeSwitch />
          {isSignedIn ? (
            <>
              <Link
                href="/dashboard"
                className="rounded-full px-4 py-2 text-sm font-medium transition-colors hover:bg-foreground/5"
              >
                Dashboard
              </Link>
              <UserMenu />
            </>
          ) : (
            <>
              <Link
                href="/sign-in"
                className="rounded-full px-4 py-2 text-sm font-medium transition-colors hover:bg-foreground/5"
              >
                Sign in
              </Link>
              <Link
                href="/sign-up"
                className="rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background transition-transform hover:scale-[1.03] active:scale-[0.98]"
              >
                Start free
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded-full md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="mobile-menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-2 max-w-6xl rounded-3xl border border-foreground/10 bg-background/95 p-4 backdrop-blur-xl md:hidden"
          >
            <ul className="space-y-1">
              {links.map((l, i) => (
                <motion.li
                  key={l.href}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 * i }}
                >
                  <a
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-xl px-3 py-3 font-display text-2xl tracking-tight"
                  >
                    {l.label}
                  </a>
                </motion.li>
              ))}
            </ul>
            <div className="mt-3 flex items-center gap-2 border-t border-foreground/10 pt-3">
              <ThemeSwitch />
              {isSignedIn ? (
                <Link href="/dashboard" className="flex-1 rounded-full bg-foreground py-2.5 text-center text-sm font-medium text-background">
                  Open dashboard
                </Link>
              ) : (
                <>
                  <Link href="/sign-in" className="flex-1 rounded-full border border-foreground/15 py-2.5 text-center text-sm font-medium">
                    Sign in
                  </Link>
                  <Link href="/sign-up" className="flex-1 rounded-full bg-foreground py-2.5 text-center text-sm font-medium text-background">
                    Start free
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  )
}
