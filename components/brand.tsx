import Link from 'next/link'
import { cn } from '@/lib/utils'

/** Three highlighter strokes, one per source the agent reads. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" aria-hidden="true" className={cn('h-7 w-7', className)}>
      <rect x="3" y="5" width="18" height="5" rx="2.5" className="fill-hl-site" transform="rotate(-6 12 7.5)" />
      <rect x="6" y="12" width="19" height="5" rx="2.5" className="fill-hl-news" transform="rotate(-6 15 14.5)" />
      <rect x="2" y="19" width="15" height="5" rx="2.5" className="fill-hl-social" transform="rotate(-6 9.5 21.5)" />
    </svg>
  )
}

export function Brand({ href = '/', className }: { href?: string; className?: string }) {
  return (
    <Link
      href={href}
      className={cn('group inline-flex items-center gap-2 rounded-md', className)}
      aria-label="Sentinent home"
    >
      <BrandMark className="transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110" />
      <span className="font-display text-[1.35rem] font-semibold tracking-[-0.03em] leading-none">
        sentinent
      </span>
    </Link>
  )
}
