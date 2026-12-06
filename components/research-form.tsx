'use client'

import { useState, memo } from 'react'
import { ArrowRight, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ResearchFormProps {
  onSubmit: (url: string) => Promise<void>
  isLoading: boolean
  initialUrl?: string
}

function normalise(input: string): string | null {
  const v = input.trim()
  if (!v) return null
  const withProto = /^https?:\/\//i.test(v) ? v : `https://${v}`
  try {
    const u = new URL(withProto)
    return (u.protocol === 'http:' || u.protocol === 'https:') && u.hostname.includes('.') ? u.toString() : null
  } catch {
    return null
  }
}

const EXAMPLES = ['linear.app', 'vercel.com', 'figma.com']

const ResearchForm = memo(function ResearchForm({ onSubmit, isLoading, initialUrl = '' }: ResearchFormProps) {
  const [url, setUrl] = useState(initialUrl)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!url.trim()) {
      setError('Enter a company website to research.')
      return
    }
    const normalised = normalise(url)
    if (!normalised) {
      setError('That doesn’t look like a website. Try something like acme.com.')
      return
    }
    await onSubmit(normalised)
  }

  return (
    <form onSubmit={handleSubmit} noValidate aria-label="Research a company">
      <label htmlFor="company-url" className="mb-2 block text-sm font-medium">
        Company website
      </label>
      <div
        className={cn(
          'flex items-center gap-1 rounded-full border bg-card p-1.5 pl-5 transition-[border-color,box-shadow] focus-within:shadow-[0_0_0_4px_hsl(var(--accent)/0.15)]',
          error ? 'border-destructive' : 'border-foreground/15 focus-within:border-accent'
        )}
      >
        <input
          id="company-url"
          inputMode="url"
          autoComplete="url"
          placeholder="acme.com"
          value={url}
          onChange={(e) => {
            setUrl(e.target.value)
            setError('')
          }}
          disabled={isLoading}
          aria-invalid={!!error}
          aria-describedby={error ? 'url-error' : undefined}
          className="min-w-0 flex-1 bg-transparent py-2.5 text-lg outline-none placeholder:text-foreground/35 disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={isLoading}
          aria-busy={isLoading}
          className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-medium text-accent-foreground transition-transform active:scale-95 disabled:opacity-70"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Researching
            </>
          ) : (
            <>
              Research
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </button>
      </div>
      {error ? (
        <p id="url-error" className="mt-2 pl-5 text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : (
        <p className="mt-3 flex flex-wrap items-center gap-2 pl-5 text-sm text-foreground/55">
          Try
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              disabled={isLoading}
              onClick={() => setUrl(ex)}
              className="rounded-full border border-foreground/15 px-2.5 py-0.5 transition-colors hover:bg-foreground hover:text-background"
            >
              {ex}
            </button>
          ))}
        </p>
      )}
    </form>
  )
})

export default ResearchForm
