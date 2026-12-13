import 'server-only'

import { cache } from 'react'

import type { Locale } from '@/i18n/routing'
import type {
  GalleryImage,
  HomePage,
  MenuCategory,
  MenuItem,
  OpeningHour,
  Page,
  ReservationSetting,
  RestaurantInfo,
  SeoDefault,
  SocialLink,
  Testimonial,
} from '@/payload-types'

import type { PageKey } from './pages'
import { getPayloadClient } from './payload'

/**
 * Frontend data access. Every query runs with `overrideAccess: false`, so the
 * same access rules as the public API apply: visitors only ever receive
 * published, confirmed content, and never staff-only fields.
 */
const publicRead = { overrideAccess: false, draft: false } as const

export const getHomePage = cache(async (locale: Locale): Promise<HomePage> => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'home-page', locale, depth: 1, ...publicRead })
})

export const getRestaurantInfo = cache(async (locale: Locale): Promise<RestaurantInfo> => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'restaurant-info', locale, depth: 1, ...publicRead })
})

export const getOpeningHours = cache(async (locale: Locale): Promise<OpeningHour> => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'opening-hours', locale, depth: 0, ...publicRead })
})

export const getSocialLinks = cache(async (): Promise<SocialLink> => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'social-links', depth: 0, ...publicRead })
})

export const getSeoDefaults = cache(async (locale: Locale): Promise<SeoDefault> => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'seo-defaults', locale, depth: 1, ...publicRead })
})

export const getReservationSettings = cache(async (locale: Locale): Promise<ReservationSetting> => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'reservation-settings', locale, depth: 0, ...publicRead })
})

export const getPage = cache(async (key: PageKey, locale: Locale): Promise<Page | null> => {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'pages',
    where: { key: { equals: key } },
    locale,
    limit: 1,
    depth: 2,
    ...publicRead,
  })
  return result.docs[0] ?? null
})

export type MenuSection = { category: MenuCategory; items: MenuItem[] }

/** Menu categories in order, each with its public items. Empty categories are left out. */
export const getMenu = cache(async (locale: Locale): Promise<MenuSection[]> => {
  const payload = await getPayloadClient()
  const [categories, items] = await Promise.all([
    payload.find({ collection: 'menu-categories', locale, sort: 'order', limit: 100, depth: 0, ...publicRead }),
    payload.find({ collection: 'menu-items', locale, sort: 'order', limit: 500, depth: 1, ...publicRead }),
  ])
  return categories.docs
    .map((category) => ({
      category,
      items: items.docs.filter((item) => {
        const id = typeof item.category === 'object' ? item.category?.id : item.category
        return id === category.id
      }),
    }))
    .filter((section) => section.items.length > 0)
})

export const getFeaturedMenuItems = cache(async (locale: Locale): Promise<MenuItem[]> => {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'menu-items',
    where: { featured: { equals: true } },
    locale,
    sort: 'order',
    limit: 6,
    depth: 1,
    ...publicRead,
  })
  return result.docs
})

export const getGalleryImages = cache(async (locale: Locale, featuredOnly = false): Promise<GalleryImage[]> => {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'gallery-images',
    where: featuredOnly ? { featured: { equals: true } } : undefined,
    locale,
    sort: 'order',
    limit: featuredOnly ? 8 : 200,
    depth: 1,
    ...publicRead,
  })
  return result.docs
})

export const getTestimonials = cache(async (locale: Locale): Promise<Testimonial[]> => {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'testimonials',
    locale,
    sort: '-date',
    limit: 6,
    depth: 0,
    ...publicRead,
  })
  return result.docs
})
