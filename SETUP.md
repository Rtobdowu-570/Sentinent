# Setup Guide

This guide will help you set up the Agentic Outreach Researcher application from scratch.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js 18+** or **Bun**
- **pnpm** (recommended) - Install with: `npm install -g pnpm`
- **Git**

## Step 1: Clone and Install

```bash
# Clone the repository
git clone <repository-url>
cd agentic-outreach-researcher

# Install dependencies
pnpm install
```

## Step 2: Set Up External Services

Sign-in uses a built-in mock (any email works), so there's no auth provider to set up. You can also run the app with no services at all: without `DATABASE_URL` it uses an in-memory store with sample data, and without `GEMINI_API_KEY` it writes emails from a template.

For the full experience, create accounts and get API keys for the following services:

### Required Services

1. **Vercel Postgres** (Database)
   - Sign up at [vercel.com](https://vercel.com)
   - Create a new Postgres database
   - Copy the connection string

2. **Google Gemini API** (AI Email Generation)
   - Visit [makersuite.google.com](https://makersuite.google.com/app/apikey)
   - Create an API key

3. **Upstash Redis** (Rate Limiting)
   - Sign up at [upstash.com](https://upstash.com)
   - Create a new Redis database
   - Copy the REST URL and token

### Optional Services (Recommended)

4. **Tavily API** (News Search)
   - Sign up at [tavily.com](https://tavily.com)
   - Get your API key

5. **Perplexity API** (Alternative News Search)
   - Sign up at [perplexity.ai](https://www.perplexity.ai)
   - Get your API key

6. **Jina AI Reader** (Web Scraping Fallback)
   - Sign up at [jina.ai](https://jina.ai)
   - Get your API key

## Step 3: Configure Environment Variables

```bash
# Copy the example environment file
cp .env.example .env

# Edit .env and add your API keys
nano .env  # or use your preferred editor
```

Update the following variables in `.env`:

```env
# Database
DATABASE_URL="your-vercel-postgres-connection-string"

# Gemini API
GEMINI_API_KEY="your-gemini-api-key"

# Upstash Redis
UPSTASH_REDIS_REST_URL="your-redis-url"
UPSTASH_REDIS_REST_TOKEN="your-redis-token"

# Optional: News Search APIs
TAVILY_API_KEY="your-tavily-key"
PERPLEXITY_API_KEY="your-perplexity-key"

# Optional: Jina AI
JINA_API_KEY="your-jina-key"
```

## Step 4: Set Up Database

```bash
# Generate Prisma client
pnpm db:generate

# Apply migrations
pnpm db:deploy
```

### Databases created with `db push`

The schema is now managed by migrations in `prisma/migrations`. If your database was created earlier with `prisma db push`, mark the baseline as applied once, then deploy:

```bash
npx prisma migrate resolve --applied 0_init
npx prisma migrate deploy
```

`migrate deploy` renames `User.clerkId` to `User.authId` and keeps existing rows. Do not use `db push` for this change: it drops the old column and creates an empty one.


## Step 5: Install Playwright Browsers

```bash
# Install Chromium for web scraping
pnpm exec playwright install chromium
```

## Step 6: Verify Setup

```bash
# Run the verification script
pnpm verify
```

This will check if all required environment variables are configured correctly.

## Step 7: Start Development Server

```bash
# Start the development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Step 8: Test the Application

```bash
# Run tests
pnpm test:ci

# Run tests with coverage
pnpm test:coverage
```

## Troubleshooting

### Database Connection Issues

If you're having trouble connecting to the database:

1. Verify your `DATABASE_URL` is correct
2. Ensure your IP is whitelisted in Vercel Postgres settings
3. Run `npx prisma migrate status` to see which migrations are applied

### Sign-in Issues

If you keep getting sent back to the sign-in page:

1. Make sure your browser accepts cookies for localhost: the session lives in the `sentinent_session` cookie
2. Clear that cookie and sign in again
3. Check that `proxy.ts` lists the routes you expect to be protected

### Build Errors

If you encounter build errors:

1. Clear Next.js cache: `rm -rf .next`
2. Reinstall dependencies: `rm -rf node_modules && pnpm install`
3. Regenerate Prisma client: `pnpm db:generate`

### Playwright Issues

If web scraping isn't working:

1. Reinstall browsers: `pnpm exec playwright install chromium`
2. Check system dependencies: `pnpm exec playwright install-deps`

## Development Workflow

1. **Create a new feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make your changes**
   - Write code
   - Add tests
   - Update documentation

3. **Run tests**
   ```bash
   pnpm test:ci
   ```

4. **Check for type errors**
   ```bash
   pnpm build
   ```

5. **Commit and push**
   ```bash
   git add .
   git commit -m "feat: your feature description"
   git push origin feature/your-feature-name
   ```

## Useful Commands

```bash
# Development
pnpm dev              # Start dev server
pnpm build            # Build for production
pnpm start            # Start production server

# Database
pnpm db:generate      # Generate Prisma client
pnpm db:deploy        # Apply migrations
pnpm db:push          # Push schema without migrations (scratch DBs only)
pnpm db:migrate       # Run migrations
pnpm db:studio        # Open Prisma Studio

# Testing
pnpm test             # Run tests in watch mode
pnpm test:ci          # Run tests once
pnpm test:coverage    # Run tests with coverage

# Utilities
pnpm verify           # Verify setup
pnpm lint             # Run ESLint
```

## Next Steps

Once your setup is complete:

1. Review the [README.md](./README.md) for project overview
2. Check the [design document](./.kiro/specs/agentic-outreach-researcher/design.md) for architecture details
3. Review the [tasks list](./.kiro/specs/agentic-outreach-researcher/tasks.md) for implementation plan
4. Start implementing features following the task order

## Getting Help

If you encounter issues:

1. Check this setup guide
2. Review the troubleshooting section
3. Check the project documentation
4. Open an issue on GitHub

## Security Notes

- Never commit `.env` files to version control
- Keep your API keys secure
- Use environment variables for all sensitive data
- Rotate API keys regularly
- Use different keys for development and production
