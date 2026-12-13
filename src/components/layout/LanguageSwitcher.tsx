'use client'

import { useLocale, useTranslations } from 'next-intl'

import { Link, usePathname } from '@/i18n/navigation'
import { cn } from '@/lib/cn'

/** Switches to the same page in the other language. */
export function LanguageSwitcher({ className }: { className?: string }) {
  const t = useTranslations('nav')
  const locale = useLocale()
  const pathname = usePathname()
  const other = locale === 'it' ? 'en' : 'it'

  return (
    <Link
      href={pathname}
      locale={other}
      hrefLang={other}
      lang={other}
      className={cn('inline-flex min-h-11 items-center text-xs font-medium uppercase tracking-wide-caps text-ivory/75 transition-colors hover:text-ivory', className)}
    >
      {/* The spoken name starts with the visible text ("EN – English"), as WCAG 2.5.3 requires. */}
      {other.toUpperCase()}
      <span className="sr-only"> – {t('switchLanguage')}</span>
    </Link>
  )
}
