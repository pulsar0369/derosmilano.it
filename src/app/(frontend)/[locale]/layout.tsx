import '../globals.css'

import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, Inter } from 'next/font/google'
import { notFound } from 'next/navigation'
import { hasLocale, NextIntlClientProvider } from 'next-intl'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import type { ReactNode } from 'react'

import {
  restaurantWhatsappHref,
  showWhatsappButton,
  WhatsAppFloatingButton,
} from '@/components/contact/WhatsApp'
import { SiteFooter } from '@/components/layout/SiteFooter'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { routing } from '@/i18n/routing'
import { getRestaurantInfo, getSeoDefaults } from '@/lib/queries'
import { isIndexable, siteURL } from '@/lib/seo'

const display = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500'],
  display: 'swap',
  variable: '--font-cormorant',
})

// Italic is only used below the fold (philosophy quote, testimonials), so it is not preloaded.
const displayItalic = Cormorant_Garamond({
  subsets: ['latin'],
  weight: '300',
  style: 'italic',
  display: 'swap',
  preload: false,
  variable: '--font-cormorant-italic',
})

const sans = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
})

export const viewport: Viewport = {
  themeColor: '#20241f',
  width: 'device-width',
  initialScale: 1,
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) return {}
  const seo = await getSeoDefaults(locale)
  return {
    metadataBase: new URL(siteURL()),
    title: { default: seo.siteName, template: `%s · ${seo.siteName}` },
    description: seo.defaultDescription || undefined,
    applicationName: seo.siteName,
    robots: isIndexable() ? undefined : { index: false, follow: false, nocache: true },
    formatDetection: { telephone: false },
  }
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)
  const [t, info] = await Promise.all([getTranslations('nav'), getRestaurantInfo(locale)])
  const whatsapp = await restaurantWhatsappHref(info)

  return (
    <html
      lang={locale}
      className={`${display.variable} ${displayItalic.variable} ${sans.variable}`}
    >
      <body className="flex min-h-svh flex-col">
        <NextIntlClientProvider>
          <a
            href="#main"
            className="sr-only z-[60] bg-ivory px-4 py-3 text-olive focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
          >
            {t('skipToContent')}
          </a>
          <SiteHeader />
          <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
            {children}
          </main>
          <SiteFooter locale={locale} />
          {showWhatsappButton(info) ? (
            <WhatsAppFloatingButton href={whatsapp} phone={info.phone} />
          ) : null}
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
