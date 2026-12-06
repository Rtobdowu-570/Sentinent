'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { cn } from '@/lib/utils'

/**
 * One cell per research in the monthly allowance (bar for large limits).
 */
export function UsageMeter({ used, limit }: { used: number; limit: number }) {
  const reduce = useReducedMotion()
  const pct = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0
  const tone = pct >= 100 ? 'bg-destructive' : pct >= 80 ? 'bg-hl-social' : 'bg-accent'

  if (limit <= 20) {
    return (
      <div className="flex gap-1.5" role="img" aria-label={`${used} of ${limit} researches used`}>
        {Array.from({ length: limit }).map((_, i) => (
          <div key={i} className="h-3 flex-1 overflow-hidden rounded-full bg-foreground/10">
            {i < used && (
              <motion.div
                className={cn('h-full rounded-full', tone)}
                initial={reduce ? false : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                style={{ originX: 0 }}
                transition={{ duration: 0.5, delay: 0.3 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}
              />
            )}
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="h-3 overflow-hidden rounded-full bg-foreground/10" role="img" aria-label={`${used} of ${limit} researches used`}>
      <motion.div
        className={cn('h-full rounded-full', tone)}
        initial={reduce ? false : { width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 1, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  )
}
