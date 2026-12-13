import type { ComponentProps, ReactNode } from 'react'

import { Link } from '@/i18n/navigation'
import { cn } from '@/lib/cn'
import { isSafeHref } from '@/lib/href'

export type ButtonVariant = 'solid' | 'outline' | 'text'
export type ButtonTone = 'light' | 'dark'

/** Shared button styles. `tone` = the background the button sits on. */
export const buttonClasses = (variant: ButtonVariant = 'solid', tone: ButtonTone = 'light', className?: string) =>
  cn(
    'group inline-flex min-h-12 items-center justify-center gap-3 px-7 text-[0.8125rem] font-medium uppercase tracking-wide-caps transition-colors duration-300',
    variant === 'solid' && tone === 'light' && 'bg-olive text-ivory hover:bg-champagne-deep',
    variant === 'solid' && tone === 'dark' && 'bg-ivory text-olive hover:bg-champagne-light',
    variant === 'outline' && tone === 'light' && 'border border-olive/30 text-charcoal hover:border-olive hover:bg-olive hover:text-ivory',
    variant === 'outline' && tone === 'dark' && 'border border-ivory/40 text-ivory hover:border-ivory hover:bg-ivory hover:text-olive',
    variant === 'text' && 'min-h-11 px-0 underline-offset-8 hover:underline',
    variant === 'text' && (tone === 'dark' ? 'text-champagne-light' : 'text-champagne-deep'),
    className,
  )

const Arrow = () => (
  <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
    →
  </span>
)

type InternalProps = Omit<ComponentProps<typeof Link>, 'className'> & {
  variant?: ButtonVariant
  tone?: ButtonTone
  arrow?: boolean
  className?: string
}

/** A button-styled link to a page of this site (localised automatically). */
export function ButtonLink({ variant, tone, arrow, className, children, ...props }: InternalProps) {
  return (
    <Link {...props} className={buttonClasses(variant, tone, className)}>
      {children}
      {arrow ? <Arrow /> : null}
    </Link>
  )
}

type ExternalProps = {
  href: string
  children: ReactNode
  variant?: ButtonVariant
  tone?: ButtonTone
  arrow?: boolean
  className?: string
  newTabLabel?: string
}

/** A button-styled link to another website, tel: or mailto:. Unsafe URLs render nothing. */
export function ExternalButtonLink({ href, children, variant, tone, arrow, className, newTabLabel }: ExternalProps) {
  if (!isSafeHref(href)) return null
  const isWeb = /^https?:/i.test(href)
  return (
    <a
      href={href}
      className={buttonClasses(variant, tone, className)}
      {...(isWeb ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {children}
      {isWeb && newTabLabel ? <span className="sr-only"> {newTabLabel}</span> : null}
      {arrow ? <Arrow /> : null}
    </a>
  )
}
