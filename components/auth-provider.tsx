'use client'

import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import type { MockUser } from '@/lib/mock-session'

interface AuthContextValue {
  user: MockUser | null
  isSignedIn: boolean
  signIn: (email: string, name?: string) => Promise<{ ok: true } | { ok: false; error: string }>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({
  initialUser,
  children,
}: {
  initialUser: MockUser | null
  children: React.ReactNode
}) {
  const [user, setUser] = useState<MockUser | null>(initialUser)
  const router = useRouter()

  const signIn = useCallback<AuthContextValue['signIn']>(async (email, name) => {
    const res = await fetch('/api/auth/sign-in', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, name }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok || !data.success) {
      return { ok: false, error: data.error || 'Sign-in failed. Try again.' }
    }
    setUser(data.user)
    router.refresh()
    return { ok: true }
  }, [router])

  const signOut = useCallback(async () => {
    await fetch('/api/auth/sign-out', { method: 'POST' })
    setUser(null)
    router.push('/')
    router.refresh()
  }, [router])

  const value = useMemo(
    () => ({ user, isSignedIn: !!user, signIn, signOut }),
    [user, signIn, signOut]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
