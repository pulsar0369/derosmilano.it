import type { Metadata } from 'next'

import { getPathname } from '@/i18n/navigation'
import { DEFAULT_LOCALE, LOCALES, type AppPathname, type Locale } from '@/i18n/routing'
import type { Media, OpeningHour, ReservationSetting, RestaurantInfo } from '@/payload-types'

import { toOpeningHoursSpecification, type DayHours } from './hours'
import { getServerURL } from './serverURL'

/** Whether search engines may index the site (false on the private staging deployment). */
export const isIndexable = (): boolean => process.env.SITE_INDEXABLE === 'true'

export const siteURL = (): string => getServerURL() || 'http://localhost:3000'

/** Absolute URL of a route in a locale, e.g. ('/contact', 'it') -> https://…/contatti */
export const localizedUrl = (href: AppPathname, locale: Locale): string => {
  const path = getPathname({ href, locale })
  return `${siteURL()}${path === '/' ? '' : path}` || siteURL()
}

export const mediaUrl = (media: Media | number | null | undefined): string | undefined => {
  if (!media || typeof media !== 'object' || !media.url) return undefined
  return media.url.startsWith('http') ? media.url : `${siteURL()}${media.url}`
}

type MetadataInput = {
  locale: Locale
  href: AppPathname
  title: string
  description?: string | null
  image?: Media | number | null
  siteName: string
}

/** Page metadata with canonical URL, hreflang alternates, Open Graph and robots rules. */
export const buildMetadata = ({ locale, href, title, description, image, siteName }: MetadataInput): Metadata => {
  const languages: Record<string, string> = Object.fromEntries(LOCALES.map((l) => [l, localizedUrl(href, l)]))
  languages['x-default'] = localizedUrl(href, DEFAULT_LOCALE)
  const imageUrl = mediaUrl(image)
  const indexable = isIndexable()

  return {
    title,
    description: description || undefined,
    alternates: { canonical: localizedUrl(href, locale), languages },
    openGraph: {
      type: 'website',
      siteName,
      title,
      description: description || undefined,
      url: localizedUrl(href, locale),
      locale: locale === 'it' ? 'it_IT' : 'en_GB',
      alternateLocale: locale === 'it' ? ['en_GB'] : ['it_IT'],
      images: imageUrl ? [{ url: imageUrl }] : undefined,
    },
    twitter: { card: imageUrl ? 'summary_large_image' : 'summary', title, description: description || undefined },
    robots: indexable ? { index: true, follow: true } : { index: false, follow: false, nocache: true },
  }
}

type JsonLdInput = {
  info: Pick<
    RestaurantInfo,
    'name' | 'description' | 'cuisine' | 'priceRange' | 'phone' | 'email' | 'address' | 'geo' | 'since' | 'confirmed'
  > & { logo?: RestaurantInfo['logo'] }
  hours: Pick<OpeningHour, 'confirmed' | 'days'>
  reservations: Pick<ReservationSetting, 'mode'>
  locale: Locale
  image?: Media | number | null
  sameAs?: string[]
}

/**
 * schema.org Restaurant data for search engines, built ONLY from facts the
 * restaurant has confirmed in the CMS. Unconfirmed or empty facts are omitted.
 */
export const buildRestaurantJsonLd = ({ info, hours, reservations, locale, image, sameAs }: JsonLdInput) => {
  const confirmed = info.confirmed ?? {}
  const address = info.address
  const hasAddress = confirmed.address && address?.street && address.city

  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': ['Restaurant', 'SeafoodRestaurant'],
    '@id': `${siteURL()}/#restaurant`,
    name: info.name,
    url: localizedUrl('/', locale),
    inLanguage: locale,
  }
  if (info.description) data.description = info.description
  if (info.cuisine) data.servesCuisine = info.cuisine
  const imageUrl = mediaUrl(image)
  if (imageUrl) data.image = imageUrl
  const logoUrl = mediaUrl(info.logo)
  if (logoUrl) data.logo = logoUrl
  if (hasAddress) {
    data.address = {
      '@type': 'PostalAddress',
      streetAddress: address.street,
      postalCode: address.postalCode || undefined,
      addressLocality: address.city,
      addressRegion: address.region || undefined,
      addressCountry: address.country || undefined,
    }
  }
  if (confirmed.geo && typeof info.geo?.latitude === 'number' && typeof info.geo?.longitude === 'number') {
    data.geo = { '@type': 'GeoCoordinates', latitude: info.geo.latitude, longitude: info.geo.longitude }
  }
  if (confirmed.phone && info.phone) data.telephone = info.phone.replace(/\s+/g, ' ')
  if (confirmed.email && info.email) data.email = info.email
  if (confirmed.priceRange && info.priceRange) data.priceRange = info.priceRange
  if (confirmed.since && info.since) data.foundingDate = String(info.since)
  if (hours.confirmed) {
    const spec = toOpeningHoursSpecification(hours.days as DayHours[] | null | undefined)
    if (spec.length) data.openingHoursSpecification = spec
  }
  data.hasMenu = localizedUrl('/menu', locale)
  data.acceptsReservations = reservations.mode ? 'True' : 'False'
  if (sameAs?.length) data.sameAs = sameAs

  return data
}

/** Serialises JSON-LD safely for a <script> tag (prevents "</script>" injection). */
export const jsonLdString = (data: unknown): string => JSON.stringify(data).replace(/</g, '\\u003c')
