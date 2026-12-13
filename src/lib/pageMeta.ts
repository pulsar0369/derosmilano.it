import 'server-only'

import type { Metadata } from 'next'
import { hasLocale } from 'next-intl'

import { routing, type AppPathname } from '@/i18n/routing'

import type { PageKey } from './pages'
import { getPage, getSeoDefaults } from './queries'
import { buildMetadata } from './seo'

/** generateMetadata for a fixed page whose text lives in the Pages collection. */
export const pageMetadata =
  (key: PageKey, href: AppPathname, fallbackTitle: Record<string, string>) =>
  async ({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> => {
    const { locale } = await params
    if (!hasLocale(routing.locales, locale)) return {}
    const [page, seo] = await Promise.all([getPage(key, locale), getSeoDefaults(locale)])
    return buildMetadata({
      locale,
      href,
      title: page?.meta?.title || page?.title || fallbackTitle[locale],
      description: page?.meta?.description || page?.intro || seo.defaultDescription,
      image: page?.meta?.image || seo.ogImage,
      siteName: seo.siteName,
    })
  }
