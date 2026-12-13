import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

/** Small uppercase label above headings. `tone` picks an accessible colour for the background. */
export function Eyebrow({ children, tone = 'light', className }: { children: ReactNode; tone?: 'light' | 'dark'; className?: string }) {
  return (
    <p className={cn('eyebrow flex items-center gap-3', tone === 'dark' ? 'text-champagne-light' : 'text-champagne-deep', className)}>
      <span aria-hidden="true" className={cn('h-px w-8', tone === 'dark' ? 'bg-champagne' : 'bg-champagne-deep/60')} />
      {children}
    </p>
  )
}
