'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { History, LayoutGrid, LogOut, Menu, PenLine, Settings, X } from 'lucide-react'
import { Brand } from '@/components/brand'
import { ThemeSwitch } from '@/components/theme-switch'
import { Avatar } from '@/components/user-menu'
import { useAuth } from '@/components/auth-provider'
import { cn } from '@/lib/utils'

const NAV = [
  { href: '/dashboard', label: 'Overview', icon: LayoutGrid },
  { href: '/research', label: 'New research', icon: PenLine },
  { href: '/history', label: 'History', icon: History },
  { href: '/settings', label: 'Settings', icon: Settings },
]

function NavList({ onNavigate, layoutKey }: { onNavigate?: () => void; layoutKey: string }) {
  const pathname = usePathname()
  return (
    <ul className="space-y-1">
      {NAV.map((item) => {
        const Icon = item.icon
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`)
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors',
                active ? 'text-background' : 'text-foreground/70 hover:bg-foreground/5 hover:text-foreground'
              )}
            >
              {active && (
                <motion.span
                  layoutId={`nav-active-${layoutKey}`}
                  className="absolute inset-0 -z-10 rounded-xl bg-foreground"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                />
              )}
              <Icon className="h-[1.05rem] w-[1.05rem]" aria-hidden="true" />
              {item.label}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

function UserBlock() {
  const { user, signOut } = useAuth()
  if (!user) return null
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-foreground/10 bg-card p-2.5">
      <Avatar name={user.name} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{user.name}</p>
        <p className="truncate text-xs text-foreground/55">{user.email}</p>
      </div>
      <button
        type="button"
        onClick={() => signOut()}
        className="grid h-8 w-8 place-items-center rounded-full text-foreground/60 transition-colors hover:bg-foreground/5 hover:text-foreground"
        aria-label="Sign out"
        title="Sign out"
      >
        <LogOut className="h-4 w-4" />
      </button>
    </div>
  )
}

export default function DashboardNav() {
  const [open, setOpen] = useState(false)

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-foreground/10 bg-sidebar px-4 py-5 lg:flex">
        <div className="flex items-center justify-between px-2">
          <Brand href="/dashboard" />
          <ThemeSwitch />
        </div>
        <nav aria-label="App" className="mt-10 flex-1">
          <NavList layoutKey="desktop" />
        </nav>
        <UserBlock />
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-foreground/10 bg-background/85 px-4 backdrop-blur-xl lg:hidden">
        <Brand href="/dashboard" />
        <div className="flex items-center gap-1">
          <ThemeSwitch />
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            className="grid h-10 w-10 place-items-center rounded-full"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-3 top-[4.5rem] z-40 space-y-4 rounded-3xl border border-foreground/10 bg-background p-3 shadow-xl lg:hidden"
          >
            <NavList layoutKey="mobile" onNavigate={() => setOpen(false)} />
            <UserBlock />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
