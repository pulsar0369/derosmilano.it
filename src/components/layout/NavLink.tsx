'use client'

import type { ReactNode } from 'react'

import { Link, usePathname } from '@/i18n/navigation'
import type { AppPathname } from '@/i18n/routing'
import { cn } from '@/lib/cn'

/** A navigation link that marks the current page for sighted and screen-reader users. */
export function NavLink({ href, children, className, onNavigate }: { href: AppPathname; children: ReactNode; className?: string; onNavigate?: () => void }) {
  const pathname = usePathname()
  const active = pathname === href || (href !== '/' && pathname.startsWith(`${href}/`))
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      onClick={onNavigate}
      className={cn(
        'relative py-2 transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-champagne after:transition-transform after:duration-300',
        active ? 'text-ivory after:scale-x-100' : 'text-ivory/75 after:scale-x-0 hover:text-ivory hover:after:scale-x-100',
        className,
      )}
    >
      {children}
    </Link>
  )
}
