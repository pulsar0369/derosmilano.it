import type { MetadataRoute } from 'next'

import { LOCALES, routing, type AppPathname } from '@/i18n/routing'
import { isIndexable, localizedUrl } from '@/lib/seo'

/** Public pages in both languages, with hreflang alternates. Empty while the site is a private staging site. */
export default function sitemap(): MetadataRoute.Sitemap {
  if (!isIndexable()) return []
  const pages = (Object.keys(routing.pathnames) as AppPathname[]).filter((p) => p !== '/reservations/sent')
  return pages.flatMap((href) =>
    LOCALES.map((locale) => ({
      url: localizedUrl(href, locale),
      changeFrequency: href === '/menu' ? ('weekly' as const) : ('monthly' as const),
      priority: href === '/' ? 1 : href === '/menu' || href === '/reservations' ? 0.8 : 0.6,
      alternates: { languages: Object.fromEntries(LOCALES.map((l) => [l, localizedUrl(href, l)])) },
    })),
  )
}
