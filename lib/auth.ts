import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { SESSION_COOKIE, decodeSession, type MockUser } from '@/lib/mock-session'

/**
 * Mock authentication.
 * Exposes auth(), currentUser(), withAuth and requireAuth. Swap these for a
 * real provider before production; callers only depend on this module.
 */

export async function currentUser(): Promise<MockUser | null> {
  const store = await cookies()
  return decodeSession(store.get(SESSION_COOKIE)?.value)
}

export async function auth(): Promise<{ userId: string | null; user: MockUser | null }> {
  const user = await currentUser()
  return { userId: user?.id ?? null, user }
}

export async function getAuthUser() {
  const user = await currentUser()
  if (!user) return null
  return { userId: user.id, user }
}

/**
 * Wrapper for protected API routes. Returns 401 when there is no session.
 */
export function withAuth(
  handler: (userId: string, request: Request) => Promise<NextResponse>
) {
  return async (request: Request) => {
    const authUser = await getAuthUser()

    if (!authUser) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized. Please sign in.' },
        { status: 401 }
      )
    }

    await ensureDbUser(authUser.user)
    return handler(authUser.userId, request)
  }
}

export async function isAuthenticated(): Promise<boolean> {
  return !!(await currentUser())
}

export async function requireAuth(): Promise<string> {
  const user = await currentUser()
  if (!user) throw new Error('Unauthorized. Please sign in.')
  return user.id
}

/**
 * Make sure the signed-in user has a row in the database and return it.
 *
 * A row created under an earlier auth provider (for example a Clerk `user_…`
 * id) has the same email but a different authId. Adopt that row instead of
 * creating a second one, which would fail on the unique email.
 */
export async function ensureDbUser(user: MockUser) {
  const { prisma } = await import('@/lib/prisma')
  const byAuthId = await prisma.user.findUnique({ where: { authId: user.id } })
  if (!byAuthId) {
    const byEmail = await prisma.user.findUnique({ where: { email: user.email } })
    if (byEmail) {
      return prisma.user.update({
        where: { id: byEmail.id },
        data: { authId: user.id, name: user.name ?? byEmail.name, imageUrl: user.imageUrl ?? byEmail.imageUrl },
      })
    }
  }
  return prisma.user.upsert({
    where: { authId: user.id },
    update: { email: user.email, name: user.name, imageUrl: user.imageUrl },
    create: { authId: user.id, email: user.email, name: user.name, imageUrl: user.imageUrl },
  })
}
