'use client'

import { useState, useEffect, useRef, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import { UsageMeter } from '@/components/dashboard/usage-meter'
import ResearchForm from '@/components/research-form'
import ProgressIndicator, { ProgressStage } from '@/components/progress-indicator'
import ResearchResults from '@/components/research-results'
import { toast } from 'sonner'
import { AlertCircle } from 'lucide-react'
import Link from 'next/link'

interface Research {
  id: string
  companyName: string
  companyUrl: string
  emailSubject: string
  emailBody: string
  generatedAt: string
  isFavorite: boolean
  tags: string[]
  scrapedData?: any
  newsArticles?: any
  linkedinData?: any
  insights?: any
}

interface UsageStats {
  monthlyUsage: number
  monthlyLimit: number
  remaining: number
  usagePercentage: number
  resetDate: string
}

export default function ResearchPage() {
  return (
    <Suspense>
      <ResearchView />
    </Suspense>
  )
}

function ResearchView() {
  const searchParams = useSearchParams()
  const initialUrl = searchParams.get('url') || ''
  const autoStarted = useRef(false)
  const [activeUrl, setActiveUrl] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [currentStage, setCurrentStage] = useState<ProgressStage>('scraping')
  const [research, setResearch] = useState<Research | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [usageStats, setUsageStats] = useState<UsageStats | null>(null)
  const [loadingStats, setLoadingStats] = useState(true)

  // Fetch usage stats on mount
  useEffect(() => {
    fetchUsageStats()
  }, [])

  // Coming from the landing page or dashboard with ?url=: start straight away
  useEffect(() => {
    if (initialUrl && !autoStarted.current) {
      autoStarted.current = true
      handleSubmit(initialUrl)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialUrl])

  const fetchUsageStats = async () => {
    setLoadingStats(true)
    try {
      const response = await fetch('/api/users/stats')
      const data = await response.json()

      if (response.ok && data.success) {
        const stats = data.stats
        setUsageStats({
          monthlyUsage: stats.monthlyUsage,
          monthlyLimit: stats.monthlyLimit,
          remaining: stats.monthlyLimit - stats.monthlyUsage,
          usagePercentage: stats.usagePercentage,
          resetDate: stats.resetDate,
        })
      }
    } catch (error) {
      console.error('Failed to fetch usage stats:', error)
    } finally {
      setLoadingStats(false)
    }
  }

  const handleSubmit = async (url: string) => {
    setActiveUrl(url)
    setIsLoading(true)
    setError(null)
    setResearch(null)
    setCurrentStage('scraping')

    try {
      // Simulate progress stages
      const progressInterval = setInterval(() => {
        setCurrentStage((prev) => {
          if (prev === 'scraping') return 'analyzing'
          if (prev === 'analyzing') return 'generating'
          return prev
        })
      }, 2000)

      const response = await fetch('/api/researches', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ companyUrl: url }),
      })

      clearInterval(progressInterval)

      const data = await response.json()

      if (!response.ok) {
        if (response.status === 429) {
          // Rate limit exceeded
          const resetDate = new Date(data.resetDate).toLocaleDateString()
          setError(
            `Monthly research limit exceeded. You've used ${data.usage} of ${data.limit} researches. ` +
            `Limit resets on ${resetDate}.`
          )
          toast.error('Rate limit exceeded', {
            description: `You've used all ${data.limit} researches this month. Resets on ${resetDate}.`,
            action: {
              label: 'Upgrade Plan',
              onClick: () => window.location.href = '/settings',
            },
          })
        } else if (response.status === 400) {
          // Scraping or validation error
          setError(data.error || 'Failed to process the company URL')
          toast.error('Scraping failed', {
            description: data.details || data.error || 'Unable to extract company information. Please try a different URL.',
          })
        } else {
          // Other errors
          setError(data.error || 'An unexpected error occurred')
          toast.error('Error', {
            description: data.error || 'An unexpected error occurred',
          })
        }
        setIsLoading(false)
        return
      }

      // Success
      setCurrentStage('complete')
      setResearch(data.research)
      fetchUsageStats()
      
      // Update usage stats
      if (usageStats) {
        const newUsage = usageStats.monthlyUsage + 1
        const newRemaining = usageStats.monthlyLimit - newUsage
        const newPercentage = Math.round((newUsage / usageStats.monthlyLimit) * 100)
        
        setUsageStats({
          ...usageStats,
          monthlyUsage: newUsage,
          remaining: newRemaining,
          usagePercentage: newPercentage,
        })

        // Warn if usage is getting low
        if (newRemaining <= 2 && newRemaining > 0) {
          toast.warning('Low usage remaining', {
            description: `You have only ${newRemaining} research${newRemaining === 1 ? '' : 'es'} left this month.`,
            action: {
              label: 'Upgrade',
              onClick: () => window.location.href = '/settings',
            },
          })
        }
      }
      
      toast.success('Email generated successfully!', {
        description: `Personalized email created for ${data.research.companyName}`,
      })
    } catch (err) {
      setError('Network error. Please check your connection and try again.')
      toast.error('Network error', {
        description: 'Please check your connection and try again.',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpdateResearch = async (updates: Partial<Research>) => {
    if (!research) return

    try {
      const response = await fetch(`/api/researches/${research.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update research')
      }

      // Update local state
      setResearch(data.research)
    } catch (err) {
      throw err // Re-throw to let the component handle the error
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-5 py-10 sm:px-10 sm:py-14">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <h1 className="max-w-[20ch] font-display text-[clamp(2.5rem,5.5vw,4rem)] font-semibold leading-[0.95] tracking-[-0.045em]">
          Who are you writing to?
        </h1>
        <div className="w-full max-w-[15rem] text-sm" aria-live="polite">
          {loadingStats ? (
            <div className="h-10 animate-pulse rounded-xl bg-foreground/[0.06]" />
          ) : (
            usageStats && (
              <>
                <div className="mb-2 flex justify-between text-foreground/60">
                  <span>{usageStats.remaining} left this month</span>
                  <span className="tabular-nums">
                    {usageStats.monthlyUsage}/{usageStats.monthlyLimit}
                  </span>
                </div>
                <UsageMeter used={usageStats.monthlyUsage} limit={usageStats.monthlyLimit} />
              </>
            )
          )}
        </div>
      </header>

      <div className="mt-10">
        <ResearchForm onSubmit={handleSubmit} isLoading={isLoading} initialUrl={initialUrl} />
      </div>

      <AnimatePresence mode="wait">
        {error && !isLoading && (
          <motion.div
            key="error"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-8 flex gap-3 rounded-2xl border border-destructive/40 bg-destructive/5 p-5"
            role="alert"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" aria-hidden="true" />
            <div>
              <p className="font-medium">That research didn’t finish</p>
              <p className="mt-1 text-sm text-foreground/70">{error}</p>
              {error.includes('limit exceeded') && (
                <Link href="/settings" className="mt-3 inline-block text-sm font-medium text-accent hover:underline">
                  See plans
                </Link>
              )}
            </div>
          </motion.div>
        )}

        {isLoading && (
          <motion.div
            key="progress"
            className="mt-8"
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <ProgressIndicator currentStage={currentStage} url={activeUrl} />
          </motion.div>
        )}

        {research && !isLoading && (
          <motion.div
            key={research.id}
            className="mt-8"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <ResearchResults research={research} onUpdate={handleUpdateResearch} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
