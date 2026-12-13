import type { AppPathname } from '@/i18n/routing'

export type NavKey = 'ourStory' | 'menu' | 'gallery' | 'location' | 'contact'

/** Main navigation (labels come from messages/*.json → nav). */
export const NAV_ITEMS: { href: AppPathname; key: NavKey }[] = [
  { href: '/our-story', key: 'ourStory' },
  { href: '/menu', key: 'menu' },
  { href: '/gallery', key: 'gallery' },
  { href: '/location', key: 'location' },
  { href: '/contact', key: 'contact' },
]
