/**
 * In-memory stand-in for the Prisma client, used when DATABASE_URL is not set.
 * It implements only the query shapes this app uses. Data lives on globalThis,
 * so it survives hot reloads but resets when the server restarts.
 *
 * New users are seeded with a few sample researches so the dashboard and
 * history pages have something to show on first visit.
 */

type Row = Record<string, any>

interface Store {
  users: Row[]
  researches: Row[]
  subscriptions: Row[]
}

const g = globalThis as unknown as { __sentinentMockDb?: Store }
const store: Store = (g.__sentinentMockDb ??= { users: [], researches: [], subscriptions: [] })

let counter = 0
const cuid = (prefix: string) =>
  `${prefix}_${Date.now().toString(36)}${(counter++).toString(36)}${Math.random().toString(36).slice(2, 6)}`

const clone = <T,>(v: T): T => (v === null || v === undefined ? v : structuredClone(v))

function nextReset() {
  const d = new Date()
  d.setMonth(d.getMonth() + 1, 1)
  d.setHours(0, 0, 0, 0)
  return d
}

// ---------- where / select helpers ----------

function matchField(value: any, cond: any): boolean {
  if (cond === null || typeof cond !== 'object' || cond instanceof Date) {
    return value === cond
  }
  if ('contains' in cond) {
    const hay = String(value ?? '')
    const needle = String(cond.contains)
    return cond.mode === 'insensitive'
      ? hay.toLowerCase().includes(needle.toLowerCase())
      : hay.includes(needle)
  }
  if ('has' in cond) return Array.isArray(value) && value.includes(cond.has)
  if ('equals' in cond) return value === cond.equals
  return true
}

function matches(row: Row, where: Row = {}): boolean {
  return Object.entries(where).every(([key, cond]) => {
    if (key === 'OR') return (cond as Row[]).some((w) => matches(row, w))
    if (key === 'AND') return (cond as Row[]).every((w) => matches(row, w))
    if (key === 'NOT') return !matches(row, cond as Row)
    return matchField(row[key], cond)
  })
}

function applySelect(row: Row | null, select?: Row): Row | null {
  if (!row || !select) return row
  const out: Row = {}
  for (const [k, v] of Object.entries(select)) if (v) out[k] = row[k]
  return out
}

function applyData(row: Row, data: Row) {
  for (const [k, v] of Object.entries(data)) {
    if (v && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Date)) {
      if ('increment' in v) row[k] = (row[k] ?? 0) + v.increment
      else if ('decrement' in v) row[k] = (row[k] ?? 0) - v.decrement
      else if ('set' in v) row[k] = v.set
      else row[k] = v
    } else if (v !== undefined) {
      row[k] = v
    }
  }
  row.updatedAt = new Date()
}

function sortRows(rows: Row[], orderBy?: Row | Row[]) {
  if (!orderBy) return rows
  const orders = Array.isArray(orderBy) ? orderBy : [orderBy]
  return [...rows].sort((a, b) => {
    for (const o of orders) {
      const [field, dir] = Object.entries(o)[0]
      const av = a[field], bv = b[field]
      if (av === bv) continue
      const cmp = av > bv ? 1 : -1
      return dir === 'desc' ? -cmp : cmp
    }
    return 0
  })
}

// ---------- seed ----------

function seedResearches(userId: string) {
  const now = Date.now()
  const day = 86_400_000
  // Fictional companies, matching the landing-page demo
  const samples = [
    {
      companyName: 'Northwind Freight',
      companyUrl: 'https://northwindfreight.com',
      emailSubject: 'Rotterdam, and the six planners you’re hiring',
      emailBody:
        'Hi there,\n\nCongrats on opening the Rotterdam cold-chain hub. With 14 ports already on temperature-controlled routes, the six route planners you’re hiring will feel every manual handoff.\n\nWe cut that planning time roughly in half. Worth 15 minutes next week?\n\nBest,',
      tags: ['logistics', 'priority'],
      isFavorite: true,
      offset: 1,
    },
    {
      companyName: 'Halcyon Health',
      companyUrl: 'https://halcyonhealth.io',
      emailSubject: 'After the Series B: keeping readmissions at -40%',
      emailBody:
        'Hi there,\n\nA 40% drop in readmissions is a number most clinics would frame. Now that the $28M Series B is closed, scaling remote physio without losing that outcome is the hard part.\n\nWe help teams keep patient check-ins personal at 10x the volume. Open to a short call?\n\nBest,',
      tags: ['healthtech'],
      isFavorite: false,
      offset: 3,
    },
    {
      companyName: 'Paperplane Studio',
      companyUrl: 'https://paperplane.studio',
      emailSubject: 'The Aurora shortlist, and a question about your foundry',
      emailBody:
        'Hi there,\n\nThe Aurora rebrand deserved that shortlist. Launching a type foundry on the side while running a 22-person studio in Lisbon is a lot of plates.\n\nWe handle licensing and sales ops for independent foundries. Could I send a two-minute overview?\n\nBest,',
      tags: ['design', 'agency'],
      isFavorite: false,
      offset: 6,
    },
  ]

  for (const s of samples) {
    const generatedAt = new Date(now - s.offset * day)
    store.researches.push({
      id: cuid('res'),
      userId,
      companyUrl: s.companyUrl,
      companyName: s.companyName,
      scrapedData: { companyName: s.companyName, description: `${s.companyName} sample record.` },
      newsArticles: [],
      linkedinData: null,
      emailSubject: s.emailSubject,
      emailBody: s.emailBody,
      insights: ['Sample record created for the demo account'],
      status: 'completed',
      generatedAt,
      isFavorite: s.isFavorite,
      tags: s.tags,
    })
  }
}

// ---------- delegates ----------

function withUserIncludes(user: Row | null, include?: Row) {
  if (!user) return null
  const out = clone(user)!
  if (include?.subscription) {
    out.subscription = clone(store.subscriptions.find((s) => s.userId === user.id) ?? null)
  }
  if (include?.researches) {
    out.researches = clone(store.researches.filter((r) => r.userId === user.id))
  }
  return out
}

function createUser(data: Row) {
  const { subscription, ...rest } = data
  const now = new Date()
  const user = { id: cuid('usr'), name: null, imageUrl: null, createdAt: now, updatedAt: now, ...rest }
  store.users.push(user)
  if (subscription?.create) subscriptionDelegate.create({ data: { ...subscription.create, userId: user.id } })
  seedResearches(user.id)
  return user
}

const userDelegate = {
  async findUnique({ where, select, include }: Row) {
    const row = store.users.find((u) => matches(u, where)) ?? null
    return applySelect(withUserIncludes(row, include), select)
  },
  async findFirst(args: Row = {}) {
    return userDelegate.findUnique(args)
  },
  async create({ data, include, select }: Row) {
    return applySelect(withUserIncludes(createUser(data), include), select)
  },
  async upsert({ where, update, create, include, select }: Row) {
    let row = store.users.find((u) => matches(u, where))
    if (row) applyData(row, update ?? {})
    else row = createUser(create)
    return applySelect(withUserIncludes(row, include), select)
  },
  async update({ where, data }: Row) {
    const row = store.users.find((u) => matches(u, where))
    if (!row) throw new Error('Record to update not found.')
    applyData(row, data)
    return clone(row)
  },
}

const researchDelegate = {
  async count({ where }: Row = {}) {
    return store.researches.filter((r) => matches(r, where)).length
  },
  async findMany({ where, orderBy, skip = 0, take, select }: Row = {}) {
    const rows = sortRows(store.researches.filter((r) => matches(r, where)), orderBy)
    const sliced = rows.slice(skip, take === undefined ? undefined : skip + take)
    return sliced.map((r) => applySelect(clone(r), select))
  },
  async findUnique({ where, select }: Row) {
    return applySelect(clone(store.researches.find((r) => matches(r, where)) ?? null), select)
  },
  async findFirst({ where, select }: Row = {}) {
    return researchDelegate.findUnique({ where, select })
  },
  async create({ data }: Row) {
    const row = {
      id: cuid('res'),
      status: 'completed',
      generatedAt: new Date(),
      isFavorite: false,
      tags: [],
      linkedinData: null,
      ...clone(data),
    }
    store.researches.push(row)
    return clone(row)
  },
  async update({ where, data }: Row) {
    const row = store.researches.find((r) => matches(r, where))
    if (!row) throw new Error('Record to update not found.')
    applyData(row, data)
    delete row.updatedAt
    return clone(row)
  },
  async delete({ where }: Row) {
    const idx = store.researches.findIndex((r) => matches(r, where))
    if (idx === -1) throw new Error('Record to delete does not exist.')
    const [row] = store.researches.splice(idx, 1)
    return row
  },
}

const subscriptionDelegate = {
  async findUnique({ where }: Row) {
    return clone(store.subscriptions.find((s) => matches(s, where)) ?? null)
  },
  create({ data }: Row) {
    const now = new Date()
    const row = {
      id: cuid('sub'),
      plan: 'free',
      monthlyUsage: 0,
      monthlyLimit: 5,
      resetDate: nextReset(),
      stripeCustomerId: null,
      stripeSubscriptionId: null,
      createdAt: now,
      updatedAt: now,
      ...data,
    }
    store.subscriptions.push(row)
    return Promise.resolve(clone(row))
  },
  async update({ where, data }: Row) {
    const row = store.subscriptions.find((s) => matches(s, where))
    if (!row) throw new Error('Record to update not found.')
    applyData(row, data)
    return clone(row)
  },
  async upsert({ where, update, create }: Row) {
    const row = store.subscriptions.find((s) => matches(s, where))
    if (row) {
      applyData(row, update ?? {})
      return clone(row)
    }
    return subscriptionDelegate.create({ data: create })
  },
}

interface MockClient {
  user: typeof userDelegate
  research: typeof researchDelegate
  subscription: typeof subscriptionDelegate
  $transaction<T>(fn: (tx: MockClient) => Promise<T>): Promise<T>
  $disconnect(): Promise<void>
}

export const mockPrisma: MockClient = {
  user: userDelegate,
  research: researchDelegate,
  subscription: subscriptionDelegate,
  async $transaction(fn) {
    return fn(mockPrisma)
  },
  async $disconnect() {},
}
