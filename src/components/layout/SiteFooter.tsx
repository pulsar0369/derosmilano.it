import Image from 'next/image'
import { getTranslations } from 'next-intl/server'

import { restaurantWhatsappHref, showWhatsappButton } from '@/components/contact/WhatsApp'
import { AddressBlock, telHref } from '@/components/location/AddressBlock'
import { HoursList } from '@/components/location/HoursList'
import { Link } from '@/i18n/navigation'
import type { Locale } from '@/i18n/routing'
import { cn } from '@/lib/cn'
import { NAV_ITEMS } from '@/lib/navigation'
import { getOpeningHours, getRestaurantInfo, getSocialLinks } from '@/lib/queries'
import { isHttpsUrl } from '@/lib/validation'

import { SocialIcon } from './SocialIcons'

const PLATFORM_NAMES: Record<string, string> = {
  instagram: 'Instagram',
  facebook: 'Facebook',
  tiktok: 'TikTok',
  tripadvisor: 'Tripadvisor',
  other: 'Web',
}

export async function SiteFooter({ locale }: { locale: Locale }) {
  const [t, tNav, tHours, tContact, info, hours, social] = await Promise.all([
    getTranslations('footer'),
    getTranslations('nav'),
    getTranslations('hours'),
    getTranslations('contact'),
    getRestaurantInfo(locale),
    getOpeningHours(locale),
    getSocialLinks(),
  ])
  const links = (social.links ?? []).filter((l) => isHttpsUrl(l.url))
  const [whatsapp, tWhatsapp, tCommon] = await Promise.all([
    restaurantWhatsappHref(info),
    getTranslations('whatsapp'),
    getTranslations('common'),
  ])
  const year = new Date().getFullYear()

  return (
    <footer className="on-dark bg-olive text-ivory">
      <div className="mx-auto grid w-full max-w-site gap-14 px-5 py-20 sm:px-8 md:grid-cols-2 lg:grid-cols-12 lg:px-12">
        <div className="lg:col-span-4">
          <Link href="/" aria-label={tNav('homeLink')} className="inline-block">
            <Image
              src="/brand/deros-logo-ivory.png"
              alt=""
              width={600}
              height={293}
              sizes="140px"
              className="h-16 w-auto"
            />
          </Link>
          {info.tagline ? (
            <p className="mt-6 max-w-xs font-display text-2xl leading-snug text-ivory/90">
              {info.tagline}
            </p>
          ) : null}
        </div>

        <div className="lg:col-span-3">
          <h2 className="eyebrow mb-5 font-sans text-champagne-light">{tContact('details')}</h2>
          <AddressBlock info={info} className="not-italic leading-relaxed text-ivory/85" />
          <ul className="mt-4 space-y-2 text-ivory/85">
            {info.phone ? (
              <li>
                <a href={telHref(info.phone)} className="hover:text-ivory">
                  {info.phone}
                </a>
              </li>
            ) : null}
            {info.email ? (
              <li>
                <a href={`mailto:${info.email}`} className="hover:text-ivory">
                  {info.email}
                </a>
              </li>
            ) : null}
            {whatsapp ? (
              <li>
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-ivory"
                >
                  {tWhatsapp('label')}
                  <span className="sr-only"> {tCommon('newTab')}</span>
                </a>
              </li>
            ) : null}
          </ul>
        </div>

        <div className="text-ivory/85 lg:col-span-3">
          <h2 className="eyebrow mb-5 font-sans text-champagne-light">{tHours('title')}</h2>
          <HoursList hours={hours} locale={locale} tone="dark" />
        </div>

        <nav aria-label={tNav('footer')} className="lg:col-span-2">
          <ul className="space-y-2 text-ivory/85">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-ivory">
                  {tNav(item.key)}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/reservations" className="hover:text-ivory">
                {tNav('book')}
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      <div className="border-t border-ivory/10">
        <div
          className={cn(
            'mx-auto flex w-full max-w-site flex-col gap-6 px-5 py-8 text-sm text-stone-light sm:px-8 md:flex-row md:items-center md:justify-between lg:px-12',
            // keep the last links clear of the floating WhatsApp button
            showWhatsappButton(info) && 'pb-24 md:pr-24 md:pb-8',
          )}
        >
          <p>
            © {year} {info.legalName || info.name}. {t('rights')}
            {info.confirmed?.legal && info.vatNumber ? (
              <> · {t('vat', { vat: info.vatNumber })}</>
            ) : null}
          </p>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="hover:text-ivory">
              {t('privacy')}
            </Link>
            <Link href="/cookies" className="hover:text-ivory">
              {t('cookies')}
            </Link>
            {links.length ? (
              <ul className="flex items-center gap-1">
                {links.map((link) => (
                  <li key={link.id ?? link.url}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={t('follow', {
                        platform: PLATFORM_NAMES[link.platform] ?? link.platform,
                      })}
                      className="inline-flex h-11 w-11 items-center justify-center text-ivory/80 transition-colors hover:text-champagne-light"
                    >
                      <SocialIcon platform={link.platform} />
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      </div>
    </footer>
  )
}
