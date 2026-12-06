import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'
import { mockPrisma } from '@/lib/mock-db'

/**
 * When DATABASE_URL is missing the app runs against an in-memory store
 * (see lib/mock-db.ts), so it can be demoed without Postgres.
 */
export const isMockDb = !process.env.DATABASE_URL

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
  pool: Pool | undefined
}

// Extract the actual PostgreSQL connection string from the Prisma Postgres URL
function getPostgresUrl(prismaUrl: string): string {
  if (prismaUrl.startsWith('prisma+postgres://')) {
    const match = prismaUrl.match(/api_key=([^&]+)/)
    if (match) {
      try {
        const decoded = JSON.parse(Buffer.from(match[1], 'base64').toString())
        return decoded.databaseUrl || prismaUrl
      } catch {
        return prismaUrl
      }
    }
  }
  return prismaUrl
}

function createRealClient(): PrismaClient {
  if (globalForPrisma.prisma) return globalForPrisma.prisma

  const pool =
    globalForPrisma.pool ??
    new Pool({
      connectionString: getPostgresUrl(process.env.DATABASE_URL || ''),
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    })

  const client = new PrismaClient({
    adapter: new PrismaPg(pool),
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  })

  if (process.env.NODE_ENV !== 'production') {
    globalForPrisma.pool = pool
    globalForPrisma.prisma = client
  }
  return client
}

export const prisma: PrismaClient = isMockDb
  ? (mockPrisma as unknown as PrismaClient)
  : createRealClient()
