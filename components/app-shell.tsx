import { redirect } from 'next/navigation'
import DashboardNav from '@/components/dashboard-nav'
import { PageTransition } from '@/components/motion/page-transition'
import { currentUser } from '@/lib/auth'

/** Server layout used by every signed-in section. */
export async function AppShell({ children }: { children: React.ReactNode }) {
  const user = await currentUser()
  if (!user) redirect('/sign-in')

  return (
    <div className="min-h-screen">
      <DashboardNav />
      <main className="lg:pl-64">
        <PageTransition>{children}</PageTransition>
      </main>
    </div>
  )
}
