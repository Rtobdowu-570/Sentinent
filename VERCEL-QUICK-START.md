# Vercel Quick Start Guide

Get your Agentic Outreach Researcher deployed to Vercel in minutes!

## 🚀 Quick Deploy (5 Minutes)

### 1. Prepare Your Repository

```bash
# Ensure your code is pushed to GitHub
git add .
git commit -m "Ready for Vercel deployment"
git push origin main
```

### 2. Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

1. Click the "Deploy" button above (or go to [vercel.com/new](https://vercel.com/new))
2. Import your GitHub repository
3. Vercel will auto-detect Next.js settings
4. Click "Deploy" (it will fail initially - that's expected!)

### 3. Add Environment Variables

Go to your project → Settings → Environment Variables and add:

**Critical Variables** (app won't work without these):
```
DATABASE_URL=<from-vercel-postgres>
GEMINI_API_KEY=<from-google>
TAVILY_API_KEY=<from-tavily>
JINA_API_KEY=<from-jina>
```

Sign-in is a built-in mock, so there are no auth keys to add. It accepts any email and its session cookie isn't signed: replace it with a real provider before you put real users or data behind a public URL.

### 4. Set Up Database

```bash
# Install Vercel CLI
npm i -g vercel

# Link your project
vercel link

# Pull environment variables
vercel env pull .env.local

# Set up database
npx prisma generate
npx prisma migrate deploy
```

### 5. Redeploy

Go to Vercel Dashboard → Deployments → Click "Redeploy"

### 6. Test Your App

Visit `https://your-app.vercel.app` and:
- ✅ Sign up with any email (or use the demo account)
- ✅ Create a research
- ✅ View dashboard

## 📋 Where to Get API Keys

| Service | URL | Free Tier |
|---------|-----|-----------|
| Vercel Postgres | [vercel.com/storage](https://vercel.com/storage) | ✅ Yes |
| Google Gemini | [makersuite.google.com](https://makersuite.google.com/app/apikey) | ✅ Yes |
| Tavily | [tavily.com](https://tavily.com) | ✅ Limited |
| Jina AI | [jina.ai](https://jina.ai) | ✅ Yes |
| Upstash Redis | [upstash.com](https://upstash.com) | ✅ Yes (optional) |

## 🔧 Troubleshooting

### Build Fails
```bash
# Check build logs in Vercel Dashboard
# Common fix: Clear build cache and redeploy
```

### Database Connection Error
```bash
# Verify DATABASE_URL is set
# Run: npx prisma migrate deploy
```

### Authentication Not Working
```bash
# Check the browser accepts the sentinent_session cookie
# Check /api/auth/sign-in returns 200 in the function logs
```

### API Errors
```bash
# Verify all API keys are valid
# Check API provider dashboards for usage limits
```

## 📚 Full Documentation

- **Detailed Guide**: [DEPLOYMENT.md](./DEPLOYMENT.md)
- **Checklist**: [.vercel-deploy-checklist.md](./.vercel-deploy-checklist.md)
- **Main README**: [README.md](./README.md)

## 💡 Pro Tips

1. **Use Preview Deployments**: Every PR gets a preview URL
2. **Environment Variables**: Set different keys for Production vs Preview
3. **Custom Domain**: Add in Settings → Domains
4. **Analytics**: Enable in Settings → Analytics
5. **Monitoring**: Set up error tracking (Sentry, LogRocket)

## 🆘 Need Help?

1. Check [Vercel Documentation](https://vercel.com/docs)
2. Review deployment logs in Vercel Dashboard
3. Check [Next.js Deployment Guide](https://nextjs.org/docs/deployment)
4. Open an issue on GitHub

## 🎉 Success!

Your app is now live! Share your deployment:
- Production URL: `https://your-app.vercel.app`
- Custom domain: Configure in Vercel settings

---

**Next Steps:**
- [ ] Add custom domain
- [ ] Enable analytics
- [ ] Set up monitoring
- [ ] Configure CI/CD
- [ ] Add end-to-end tests
