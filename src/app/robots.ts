import type { MetadataRoute } from 'next'

import { isIndexable, siteURL } from '@/lib/seo'

/** Staging (SITE_INDEXABLE not "true") blocks all crawlers; production allows the public pages. */
export default function robots(): MetadataRoute.Robots {
  if (!isIndexable()) return { rules: { userAgent: '*', disallow: '/' } }
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api', '/prenota/inviata', '/en/book/sent'] },
    sitemap: `${siteURL()}/sitemap.xml`,
    host: siteURL(),
  }
}
