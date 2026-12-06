import { NextRequest, NextResponse } from 'next/server'
import { auth, ensureDbUser, withAuth } from '@/lib/auth'
import { prisma, isMockDb } from '@/lib/prisma'
import type { ScrapedData } from '@/lib/types'
import { ScrapingService } from '@/lib/services/scraping.service'
import { AnalysisService } from '@/lib/services/analysis.service'
import { EmailGenerationService } from '@/lib/services/email-generation.service'
import { rateLimitService } from '@/lib/services/rate-limit.service'
import { Prisma } from '@prisma/client'

function fallbackScrapedData(url: string): ScrapedData {
  let host = url
  try {
    host = new URL(url).hostname.replace(/^www\./, '')
  } catch {}
  const base = host.split('.')[0] || host
  const companyName = base.charAt(0).toUpperCase() + base.slice(1)
  return {
    companyName,
    description: `${companyName} (${host}). The site could not be read, so this draft is based on the domain only.`,
    rawHtml: '',
    metadata: { fallback: true },
  }
}

/**
 * POST /api/researches
 * Create a new research by scraping, analyzing, and generating email
 * 
 * Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.7, 8.6
 */
export const POST = withAuth(async (authUserId: string, request: Request) => {
  try {
    const body = await request.json()
    const { companyUrl } = body

    // Validate input
    if (!companyUrl || typeof companyUrl !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Company URL is required' },
        { status: 400 }
      )
    }

    // Check rate limits (this also ensures user exists in database)
    const rateLimitResult = await rateLimitService.checkLimit(authUserId)
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: 'Monthly research limit exceeded',
          upgradeUrl: '/pricing',
          limit: rateLimitResult.limit,
          usage: rateLimitResult.currentUsage,
          resetDate: rateLimitResult.resetDate,
        },
        { status: 429 }
      )
    }

    // Initialize services
    const scrapingService = new ScrapingService()
    const analysisService = new AnalysisService()
    const emailService = new EmailGenerationService()

    // Step 1: Scrape company website
    let scrapedData: ScrapedData
    try {
      scrapedData = await scrapingService.scrapeUrl(companyUrl)
    } catch (error) {
      // In demo mode (no database configured) keep going with what the URL tells us
      if (isMockDb) {
        scrapedData = fallbackScrapedData(companyUrl)
      } else return NextResponse.json(
        {
          success: false,
          error: 'Failed to scrape company website',
          details: error instanceof Error ? error.message : 'Unknown error',
        },
        { status: 400 }
      )
    }

    // Step 2: Search for news articles
    const newsArticles = await analysisService.searchNews(scrapedData.companyName, 90)

    // Step 3: Search for LinkedIn data (optional)
    const linkedinData = await analysisService.searchLinkedIn(scrapedData.companyName)

    // Step 4: Extract insights
    const insights = analysisService.extractInsights(scrapedData, newsArticles)

    // Step 5: Generate personalized email
    let generatedEmail
    try {
      generatedEmail = await emailService.generateEmail({
        companyName: scrapedData.companyName,
        description: scrapedData.description,
        newsArticles,
        insights,
        scrapedData: {
          industry: scrapedData.industry,
          size: scrapedData.size,
          location: scrapedData.location,
        },
      })
    } catch (error) {
      return NextResponse.json(
        {
          success: false,
          error: 'Failed to generate email',
          details: error instanceof Error ? error.message : 'Unknown error',
        },
        { status: 500 }
      )
    }

    // Step 6: Get database user ID from the auth user ID
    const user = await prisma.user.findUnique({
      where: { authId: authUserId },
      select: { id: true },
    })

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          error: 'User not found in database',
        },
        { status: 404 }
      )
    }

    // Step 7 & 8: Save research and increment usage in a transaction
    // This ensures atomicity - either both operations succeed or both fail
    const research = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      // Create research
      const newResearch = await tx.research.create({
        data: {
          userId: user.id,
          companyUrl,
          companyName: scrapedData.companyName,
          scrapedData: scrapedData as any,
          newsArticles: newsArticles as any,
          linkedinData: linkedinData as any,
          emailSubject: generatedEmail.subject,
          emailBody: generatedEmail.body,
          insights: insights as any,
          status: 'completed',
        },
      })

      // Increment usage counter
      const subscription = await tx.subscription.findUnique({
        where: { userId: user.id },
      })

      if (!subscription) {
        throw new Error('Subscription not found')
      }

      await tx.subscription.update({
        where: { userId: user.id },
        data: {
          monthlyUsage: subscription.monthlyUsage + 1,
        },
      })

      return newResearch
    })

    // Return complete research object
    return NextResponse.json({
      success: true,
      research,
    })
  } catch (error) {
    console.error('Error creating research:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'An unexpected error occurred',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
})

/**
 * GET /api/researches
 * List all researches for authenticated user with pagination, search, and filtering
 * 
 * Requirements: 6.2, 6.3, 7.3, 7.4
 */
export async function GET(request: NextRequest) {
  try {
    // Get authenticated user
    const { userId: authUserId, user: sessionUser } = await auth()
    if (sessionUser) await ensureDbUser(sessionUser)
    
    if (!authUserId) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized. Please sign in.' },
        { status: 401 }
      )
    }

    // Get database user ID from the auth user ID
    const user = await prisma.user.findUnique({
      where: { authId: authUserId },
      select: { id: true },
    })

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found in database' },
        { status: 404 }
      )
    }

    // Parse query parameters
    const searchParams = request.nextUrl.searchParams
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const search = searchParams.get('search') || ''
    const isFavorite = searchParams.get('favorite') === 'true'
    const tag = searchParams.get('tag') || ''

    // Build where clause
    const where: any = { userId: user.id }

    // Add search filter
    if (search) {
      where.OR = [
        { companyName: { contains: search, mode: 'insensitive' } },
        { companyUrl: { contains: search, mode: 'insensitive' } },
        { tags: { has: search } },
      ]
    }

    // Add favorite filter
    if (isFavorite) {
      where.isFavorite = true
    }

    // Add tag filter
    if (tag) {
      where.tags = { has: tag }
    }

    // Get total count
    const total = await prisma.research.count({ where })

    // Get paginated results
    const researches = await prisma.research.findMany({
      where,
      orderBy: { generatedAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    })

    return NextResponse.json({
      success: true,
      researches,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    })
  } catch (error) {
    console.error('Error fetching researches:', error)
    return NextResponse.json(
      {
        success: false,
        error: 'An unexpected error occurred',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}
