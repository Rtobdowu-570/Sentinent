import { currentUser, ensureDbUser } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { User, Mail, Calendar, CreditCard, Zap, RefreshCw } from 'lucide-react'
import { ThemeToggle } from '@/components/theme-toggle'
import { prisma } from '@/lib/prisma'

interface SubscriptionData {
  plan: string
  monthlyUsage: number
  monthlyLimit: number
  resetDate: string
  usagePercentage: number
}

async function getSubscriptionData(): Promise<(SubscriptionData & { createdAt: string }) | null> {
  try {
    const sessionUser = await currentUser()
    if (!sessionUser) return null
    const dbUser = await ensureDbUser(sessionUser)

    const existing = await prisma.subscription.findUnique({ where: { userId: dbUser.id } })
    if (!existing) {
      await prisma.subscription.create({
        data: {
          userId: dbUser.id,
          plan: 'free',
          monthlyUsage: 0,
          monthlyLimit: 5,
          resetDate: new Date(new Date().setMonth(new Date().getMonth() + 1)),
        },
      })
    }

    const user = await prisma.user.findUnique({
      where: { id: dbUser.id },
      include: { subscription: true },
    })

    if (!user?.subscription) return null

    const usagePercentage = Math.round(
      (user.subscription.monthlyUsage / user.subscription.monthlyLimit) * 100
    )

    return {
      plan: user.subscription.plan,
      monthlyUsage: user.subscription.monthlyUsage,
      monthlyLimit: user.subscription.monthlyLimit,
      resetDate: new Date(user.subscription.resetDate).toISOString(),
      usagePercentage,
      createdAt: new Date(user.createdAt).toISOString(),
    }
  } catch (error) {
    console.error('Error fetching subscription data:', error)
    return null
  }
}

export default async function SettingsPage() {
  const user = await currentUser()
  if (!user) redirect('/sign-in')

  const subscriptionData = await getSubscriptionData()

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="mb-8 font-display text-5xl font-semibold tracking-[-0.04em]">Settings</h1>
        <Card>
          <CardContent className="pt-6">
            <p className="text-muted-foreground">Unable to load user information. Please try again later.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    })
  }

  const getInitials = (name: string | null) => {
    if (!name) return 'U'
    const parts = name.split(' ')
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    }
    return name.substring(0, 2).toUpperCase()
  }

  const userName = user.name || 'User'
  const userEmail = user.email
  const joinDate = subscriptionData?.createdAt ? formatDate(subscriptionData.createdAt) : 'Today'

  return (
    <div className="mx-auto max-w-4xl px-5 py-10 sm:px-10 sm:py-14">
      <div className="mb-10">
        <h1 className="font-display text-[clamp(2.5rem,5.5vw,4rem)] font-semibold leading-[0.95] tracking-[-0.045em]">Settings</h1>
        <p className="mt-3 text-foreground/60">Your profile, plan and appearance.</p>
      </div>
      <p className="mb-6 rounded-2xl border border-foreground/10 bg-hl-social/25 px-4 py-3 text-sm">
        You’re signed in with a demo account. Profile details come from the email you signed in with.
      </p>

      <div className="space-y-6">
        {/* Profile Information */}
        <Card>
          <CardHeader>
            <CardTitle>Profile Information</CardTitle>
            <CardDescription>Your account details and profile information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center gap-4">
              <Avatar className="h-20 w-20">
                <AvatarImage src={user.imageUrl ?? undefined} alt={userName} />
                <AvatarFallback className="bg-hl-news font-display text-xl font-semibold text-hl-ink">{getInitials(userName)}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h3 className="text-xl font-semibold">{userName}</h3>
                <p className="text-sm text-muted-foreground">{userEmail}</p>
              </div>
            </div>

            <Separator />

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex items-start gap-3">
                <User className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Full Name</p>
                  <p className="text-sm text-muted-foreground">{userName}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Email Address</p>
                  <p className="text-sm text-muted-foreground break-all">{userEmail}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Member Since</p>
                  <p className="text-sm text-muted-foreground">{joinDate}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Subscription & Usage */}
        <Card>
          <CardHeader>
            <CardTitle>Subscription & Usage</CardTitle>
            <CardDescription>Your current plan and usage statistics</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {subscriptionData ? (
              <>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                      <CreditCard className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Current Plan</p>
                      <p className="text-2xl font-bold capitalize">{subscriptionData.plan}</p>
                    </div>
                  </div>
                  <Badge variant={subscriptionData.plan === 'free' ? 'secondary' : 'default'} className="text-sm">
                    {subscriptionData.plan === 'free' ? 'Free Tier' : 'Pro Tier'}
                  </Badge>
                </div>

                <Separator />

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Zap className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">Monthly Usage</p>
                        <p className="text-sm text-muted-foreground">
                          {subscriptionData.monthlyUsage} of {subscriptionData.monthlyLimit} researches used
                        </p>
                      </div>
                    </div>
                    <span className="text-lg font-semibold">
                      {subscriptionData.monthlyUsage} / {subscriptionData.monthlyLimit}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div className="w-full bg-secondary rounded-full h-3">
                      <div
                        className="bg-primary h-3 rounded-full transition-all"
                        style={{ 
                          width: `${Math.min(subscriptionData.usagePercentage, 100)}%`,
                        }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {subscriptionData.usagePercentage}% of monthly limit used
                    </p>
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <RefreshCw className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Usage Resets</p>
                      <p className="text-sm text-muted-foreground">
                        {formatDate(subscriptionData.resetDate)}
                      </p>
                    </div>
                  </div>
                </div>

                {subscriptionData.plan === 'free' && (
                  <div className="mt-4 p-4 bg-muted rounded-lg">
                    <p className="text-sm font-medium mb-1">Upgrade to Pro</p>
                    <p className="text-sm text-muted-foreground">
                      Get 100 researches per month and unlock advanced features
                    </p>
                  </div>
                )}
              </>
            ) : (
              <p className="text-sm text-muted-foreground">Unable to load subscription information</p>
            )}
          </CardContent>
        </Card>

        {/* Appearance */}
        <Card>
          <CardHeader>
            <CardTitle>Appearance</CardTitle>
            <CardDescription>Customize how the application looks</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium mb-1">Theme Preference</p>
                <p className="text-sm text-muted-foreground">
                  Choose your preferred color theme
                </p>
              </div>
              <ThemeToggle />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
