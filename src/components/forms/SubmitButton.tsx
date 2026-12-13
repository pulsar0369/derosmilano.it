'use client'

import type { ReactNode } from 'react'
import { useFormStatus } from 'react-dom'

import { buttonClasses } from '@/components/ui/Button'

/** A submit button that disables itself and shows progress while its form is sending. */
export function SubmitButton({ children, pendingLabel, className }: { children: ReactNode; pendingLabel: string; className?: string }) {
  const { pending } = useFormStatus()
  return (
    <button type="submit" disabled={pending} aria-disabled={pending} className={buttonClasses('solid', 'light', `${className ?? ''} disabled:opacity-70`)}>
      {pending ? (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 animate-spin" fill="none">
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
          <path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>
      ) : null}
      {pending ? pendingLabel : children}
    </button>
  )
}
