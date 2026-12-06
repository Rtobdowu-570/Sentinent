/**
 * Mock session primitives shared by the server auth helpers, the proxy and
 * the client provider. A session is a base64url-encoded JSON blob in a cookie.
 *
 * This is NOT secure: anyone can forge the cookie. It exists so the app can be
 * run and demoed without an identity provider. Swap it for real auth before
 * shipping.
 */

export const SESSION_COOKIE = 'sentinent_session'

export interface MockUser {
  id: string
  email: string
  name: string
  imageUrl: string | null
}

function toBase64Url(input: string): string {
  const b64 =
    typeof Buffer !== 'undefined'
      ? Buffer.from(input, 'utf8').toString('base64')
      : btoa(unescape(encodeURIComponent(input)))
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(input: string): string {
  const b64 = input.replace(/-/g, '+').replace(/_/g, '/')
  return typeof Buffer !== 'undefined'
    ? Buffer.from(b64, 'base64').toString('utf8')
    : decodeURIComponent(escape(atob(b64)))
}

/** Stable, readable id derived from the email so the same login maps to the same data. */
export function userIdFromEmail(email: string): string {
  let h = 2166136261
  for (const ch of email.trim().toLowerCase()) {
    h ^= ch.charCodeAt(0)
    h = Math.imul(h, 16777619)
  }
  return `mock_${(h >>> 0).toString(36)}`
}

export function createMockUser(email: string, name?: string): MockUser {
  const clean = email.trim().toLowerCase()
  const fallbackName = clean
    .split('@')[0]
    .split(/[._-]+/)
    .filter(Boolean)
    .map((p) => p[0].toUpperCase() + p.slice(1))
    .join(' ')
  return {
    id: userIdFromEmail(clean),
    email: clean,
    name: (name && name.trim()) || fallbackName || 'Guest',
    imageUrl: null,
  }
}

export function encodeSession(user: MockUser): string {
  return toBase64Url(JSON.stringify(user))
}

export function decodeSession(value: string | undefined | null): MockUser | null {
  if (!value) return null
  try {
    const parsed = JSON.parse(fromBase64Url(value))
    if (parsed && typeof parsed.id === 'string' && typeof parsed.email === 'string') {
      return {
        id: parsed.id,
        email: parsed.email,
        name: typeof parsed.name === 'string' ? parsed.name : parsed.email,
        imageUrl: parsed.imageUrl ?? null,
      }
    }
  } catch {
    // fall through
  }
  return null
}

export const DEMO_USER = createMockUser('demo@sentinent.app', 'Demo User')
