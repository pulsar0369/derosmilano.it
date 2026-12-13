'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useId, useRef, useState } from 'react'

import { buttonClasses } from '@/components/ui/Button'
import { Link } from '@/i18n/navigation'
import { NAV_ITEMS } from '@/lib/navigation'

import { LanguageSwitcher } from './LanguageSwitcher'
import { NavLink } from './NavLink'

/** Full-screen navigation for small screens. Closes with Escape, on navigation, and returns focus to the toggle. */
export function MobileNav() {
  const t = useTranslations('nav')
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const toggleRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    panelRef.current?.querySelector<HTMLElement>('a')?.focus()

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false)
        toggleRef.current?.focus()
      }
      // Keep keyboard focus inside the open menu.
      if (event.key === 'Tab' && panelRef.current) {
        const focusable = [toggleRef.current, ...panelRef.current.querySelectorAll<HTMLElement>('a, button')].filter(Boolean) as HTMLElement[]
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="lg:hidden">
      <button
        ref={toggleRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? t('closeMenu') : t('openMenu')}
        onClick={() => setOpen((value) => !value)}
        className="relative z-50 inline-flex h-11 w-11 items-center justify-center text-ivory"
      >
        <span aria-hidden="true" className="relative block h-3 w-6">
          <span className={`absolute left-0 top-0 h-px w-6 bg-current transition-transform duration-300 ${open ? 'translate-y-1.5 rotate-45' : ''}`} />
          <span className={`absolute bottom-0 left-0 h-px w-6 bg-current transition-transform duration-300 ${open ? '-translate-y-1.5 -rotate-45' : ''}`} />
        </span>
      </button>

      <div
        id={panelId}
        ref={panelRef}
        hidden={!open}
        className="on-dark fixed inset-0 z-40 overflow-y-auto bg-olive px-6 pb-10 pt-28"
        // Following any link closes the menu.
        onClick={(event) => {
          if ((event.target as HTMLElement).closest('a')) setOpen(false)
        }}
      >
        <nav aria-label={t('primary')}>
          <ul className="space-y-1">
            <li>
              <NavLink href="/" className="block font-display text-4xl">
                {t('home')}
              </NavLink>
            </li>
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <NavLink href={item.href} className="block font-display text-4xl">
                  {t(item.key)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-10 flex items-center justify-between gap-4 border-t border-ivory/15 pt-8">
          <Link href="/reservations" className={buttonClasses('solid', 'dark')}>
            {t('book')}
          </Link>
          <LanguageSwitcher />
        </div>
      </div>
    </div>
  )
}
