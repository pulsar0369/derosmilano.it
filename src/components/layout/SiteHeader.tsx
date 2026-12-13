import Image from 'next/image'
import { getTranslations } from 'next-intl/server'

import { buttonClasses } from '@/components/ui/Button'
import { Link } from '@/i18n/navigation'
import { NAV_ITEMS } from '@/lib/navigation'

import { LanguageSwitcher } from './LanguageSwitcher'
import { MobileNav } from './MobileNav'
import { NavLink } from './NavLink'

export async function SiteHeader() {
  const t = await getTranslations('nav')

  return (
    <header className="on-dark sticky top-0 z-50 border-b border-ivory/10 bg-olive">
      <div className="mx-auto flex h-20 w-full max-w-site items-center justify-between gap-6 px-5 sm:px-8 lg:px-12">
        <Link href="/" aria-label={t('homeLink')} className="logo-shine z-50 inline-flex shrink-0 items-center">
          <Image src="/brand/deros-logo-ivory.png" alt="" width={600} height={293} sizes="100px" loading="eager" className="h-10 w-auto sm:h-11" />
        </Link>

        <nav aria-label={t('primary')} className="hidden lg:block">
          <ul className="flex items-center gap-8 text-[0.8125rem] font-medium uppercase tracking-wide-caps">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <NavLink href={item.href}>{t(item.key)}</NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden items-center gap-6 lg:flex">
          <LanguageSwitcher />
          <Link href="/reservations" className={buttonClasses('outline', 'dark', 'min-h-11 px-5')}>
            {t('book')}
          </Link>
        </div>

        <div className="flex items-center gap-1 lg:hidden">
          <Link href="/reservations" className="inline-flex min-h-11 items-center px-3 text-xs font-medium uppercase tracking-wide-caps text-ivory">
            {t('reservations')}
          </Link>
          <MobileNav />
        </div>
      </div>
    </header>
  )
}
