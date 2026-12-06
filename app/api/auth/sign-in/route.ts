import { NextResponse } from 'next/server'
import { SESSION_COOKIE, createMockUser, encodeSession } from '@/lib/mock-session'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * POST /api/auth/sign-in
 * Mock sign-in: any well-formed email is accepted. The password is ignored.
 */
export async function POST(request: Request) {
  let body: { email?: unknown; name?: unknown } = {}
  try {
    body = await request.json()
  } catch {
    // empty body
  }

  const email = typeof body.email === 'string' ? body.email : ''
  const name = typeof body.name === 'string' ? body.name : undefined

  if (!EMAIL_RE.test(email.trim())) {
    return NextResponse.json(
      { success: false, error: 'Enter an email like you@company.com.' },
      { status: 400 }
    )
  }

  const user = createMockUser(email, name)
  const response = NextResponse.json({ success: true, user })
  response.cookies.set(SESSION_COOKIE, encodeSession(user), {
    httpOnly: false,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  })
  return response
}
