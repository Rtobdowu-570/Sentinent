import { NextResponse, type NextRequest } from 'next/server'
import { SESSION_COOKIE, decodeSession } from '@/lib/mock-session'

const PROTECTED = ['/dashboard', '/research', '/history', '/settings']

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  const isProtected = PROTECTED.some((p) => pathname === p || pathname.startsWith(`${p}/`))
  const user = decodeSession(request.cookies.get(SESSION_COOKIE)?.value)

  if (isProtected && !user) {
    const url = request.nextUrl.clone()
    url.pathname = '/sign-in'
    url.search = `?redirect_url=${encodeURIComponent(pathname + search)}`
    return NextResponse.redirect(url)
  }

  if ((pathname === '/sign-in' || pathname === '/sign-up') && user) {
    const url = request.nextUrl.clone()
    url.pathname = '/dashboard'
    url.search = ''
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/research/:path*', '/history/:path*', '/settings/:path*', '/sign-in', '/sign-up'],
}
