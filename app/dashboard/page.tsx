import Link from 'next/link'
import { redirect } from 'next/navigation'
import { currentUser, ensureDbUser } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { UsageMeter } from '@/components/dashboard/usage-meter'
import { RecentList, type RecentResearch } from '@/components/dashboard/recent-list'
import { QuickStart } from '@/components/dashboard/quick-start'

async function getStats(userId: string) {
  const totalResearches = await prisma.research.count({ where: { userId } })

  let subscription = await prisma.subscription.findUnique({ where: { userId } })
  if (!subscription) {
    const resetDate = new Date()
    resetDate.setMonth(resetDate.getMonth() + 1, 1)
    resetDate.setHours(0, 0, 0, 0)
    subscription = await prisma.subscription.create({
      data: { userId, plan: 'free', monthlyUsage: 0, monthlyLimit: 5, resetDate },
    })
  }

  const favoritesCount = await prisma.research.count({ where: { userId, isFavorite: true } })

  const recent = await prisma.research.findMany({
    where: { userId },
    orderBy: { generatedAt: 'desc' },
    take: 6,
    select: {
      id: true,
      companyName: true,
      companyUrl: true,
      generatedAt: true,
      isFavorite: true,
      tags: true,
      emailSubject: true,
    },
  })

  return {
    totalResearches,
    favoritesCount,
    subscription,
    recent: recent.map((r: any) => ({ ...r, generatedAt: new Date(r.generatedAt).toISOString() })) as RecentResearch[],
  }
}

function greeting() {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
}

export default async function DashboardPage() {
  const user = await currentUser()
  if (!user) redirect('/sign-in')

  let stats: Awaited<ReturnType<typeof getStats>> | null = null
  try {
    const dbUser = await ensureDbUser(user)
    stats = await getStats(dbUser.id)
  } catch (error) {
    console.error('Error loading dashboard:', error)
  }

  const firstName = user.name.split(' ')[0]

  if (!stats) {
    return (
      <div className="mx-auto max-w-5xl px-5 py-12 sm:px-10">
        <h1 className="font-display text-5xl font-semibold tracking-[-0.04em]">Overview</h1>
        <p className="mt-6 max-w-prose text-foreground/70">
          Your stats couldn’t be loaded because the database didn’t respond. Check DATABASE_URL, or unset it to use the
          built-in demo data, then reload.
        </p>
      </div>
    )
  }

  const { subscription: sub } = stats
  const remaining = Math.max(0, sub.monthlyLimit - sub.monthlyUsage)
  const resetLabel = new Date(sub.resetDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-10 sm:py-14">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="text-foreground/55">{greeting()},</p>
          <h1 className="font-display text-[clamp(2.75rem,6vw,4.5rem)] font-semibold leading-[0.95] tracking-[-0.045em]">
            {firstName}.
          </h1>
        </div>
        <div className="w-full sm:w-[24rem]">
          <QuickStart />
        </div>
      </header>

      <section aria-labelledby="usage-heading" className="mt-12 rounded-3xl border border-foreground/10 bg-card p-6 sm:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="usage-heading" className="font-display text-2xl font-semibold tracking-tight">
            {remaining === 0
              ? 'You’ve used every research this month'
              : `${remaining} ${remaining === 1 ? 'research' : 'researches'} left this month`}
          </h2>
          <p className="text-sm text-foreground/55">Resets {resetLabel}</p>
        </div>
        <div className="mt-6">
          <UsageMeter used={sub.monthlyUsage} limit={sub.monthlyLimit} />
        </div>

        <dl className="mt-8 grid grid-cols-3 divide-x divide-foreground/10 border-t border-foreground/10 pt-6">
          <div className="pr-4">
            <dt className="text-sm text-foreground/55">All time</dt>
            <dd className="mt-1 font-display text-3xl font-semibold tabular-nums tracking-tight">{stats.totalResearches}</dd>
          </div>
          <div className="px-4 sm:px-6">
            <dt className="text-sm text-foreground/55">Favourites</dt>
            <dd className="mt-1 font-display text-3xl font-semibold tabular-nums tracking-tight">{stats.favoritesCount}</dd>
          </div>
          <div className="pl-4 sm:pl-6">
            <dt className="text-sm text-foreground/55">Plan</dt>
            <dd className="mt-1 flex items-baseline gap-2">
              <span className="font-display text-3xl font-semibold capitalize tracking-tight">{sub.plan}</span>
              {sub.plan === 'free' && (
                <Link href="/settings" className="text-sm text-accent underline-offset-4 hover:underline">
                  Upgrade
                </Link>
              )}
            </dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="recent-heading" className="mt-14">
        <div className="mb-2 flex items-baseline justify-between">
          <h2 id="recent-heading" className="font-display text-2xl font-semibold tracking-tight">
            Recent research
          </h2>
          {stats.recent.length > 0 && (
            <Link href="/history" className="text-sm text-foreground/60 underline-offset-4 hover:text-foreground hover:underline">
              See all
            </Link>
          )}
        </div>

        {stats.recent.length === 0 ? (
          <div className="mt-4 rounded-3xl border border-dashed border-foreground/20 p-10 text-center">
            <p className="font-display text-xl font-semibold">Nothing researched yet</p>
            <p className="mt-2 text-foreground/60">Paste a company website above and your first draft will land here.</p>
          </div>
        ) : (
          <RecentList items={stats.recent} />
        )}
      </section>
    </div>
  )
}
