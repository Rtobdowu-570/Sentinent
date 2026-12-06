/**
 * @jest-environment node
 */
// Always use the in-memory store here, even when .env points at a real database.
jest.mock('@/lib/prisma', () => {
  const { mockPrisma } = jest.requireActual('@/lib/mock-db')
  return { prisma: mockPrisma, isMockDb: true }
})

import { ensureDbUser } from '@/lib/auth'
import { mockPrisma } from '@/lib/mock-db'
import { createMockUser } from '@/lib/mock-session'

describe('ensureDbUser', () => {
  it('creates a row for a new user', async () => {
    const user = createMockUser('new.person@example.com', 'New Person')
    const row = await ensureDbUser(user)
    expect(row.authId).toBe(user.id)
    expect(row.email).toBe('new.person@example.com')
  })

  it('returns the same row on later sign-ins', async () => {
    const user = createMockUser('repeat@example.com', 'Repeat')
    const first = await ensureDbUser(user)
    const second = await ensureDbUser(user)
    expect(second.id).toBe(first.id)
  })

  it('adopts a row created under an earlier provider id with the same email', async () => {
    const legacy = await mockPrisma.user.create({
      data: { authId: 'user_legacyClerkId', email: 'legacy@example.com', name: 'Legacy' },
    })
    const user = createMockUser('legacy@example.com', 'Legacy')
    const row = await ensureDbUser(user)
    expect(row.id).toBe(legacy!.id)
    expect(row.authId).toBe(user.id)
    const again = await ensureDbUser(user)
    expect(again.id).toBe(legacy!.id)
  })
})
