'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight } from 'lucide-react'

export function QuickStart() {
  const router = useRouter()
  const [value, setValue] = useState('')

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        const v = value.trim()
        router.push(v ? `/research?url=${encodeURIComponent(/^https?:\/\//i.test(v) ? v : `https://${v}`)}` : '/research')
      }}
      className="flex items-center gap-1 rounded-full border border-foreground/15 bg-card p-1.5 pl-5 transition-[border-color,box-shadow] focus-within:border-accent focus-within:shadow-[0_0_0_4px_hsl(var(--accent)/0.15)]"
    >
      <label htmlFor="quick-url" className="sr-only">
        Company website
      </label>
      <input
        id="quick-url"
        inputMode="url"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Research a company: acme.com"
        className="min-w-0 flex-1 bg-transparent py-2 outline-none placeholder:text-foreground/40"
      />
      <button
        type="submit"
        className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-accent-foreground transition-transform active:scale-95"
      >
        Start
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </form>
  )
}
