/** The fixed pages of the site that have editable text and SEO in the Pages collection. */
export const PAGE_KEYS = [
  'our-story',
  'menu',
  'gallery',
  'contact',
  'location',
  'reservations',
  'privacy',
  'cookies',
] as const

export type PageKey = (typeof PAGE_KEYS)[number]
