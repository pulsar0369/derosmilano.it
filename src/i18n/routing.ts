import { defineRouting } from 'next-intl/routing'

export const LOCALES = ['it', 'en'] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = 'it'

/**
 * Italian is the primary language and has no URL prefix (/menu, /contatti).
 * English lives under /en with English slugs (/en/contact).
 */
export const routing = defineRouting({
  locales: LOCALES,
  defaultLocale: DEFAULT_LOCALE,
  localePrefix: 'as-needed',
  // Always serve the language in the URL; never redirect based on the browser
  // language (predictable for guests and for search engines).
  localeDetection: false,
  alternateLinks: false,
  // No cookies for visitors: the language is always taken from the URL.
  localeCookie: false,
  pathnames: {
    '/': '/',
    '/our-story': { it: '/la-nostra-storia', en: '/our-story' },
    '/menu': '/menu',
    '/gallery': { it: '/galleria', en: '/gallery' },
    '/contact': { it: '/contatti', en: '/contact' },
    '/location': { it: '/dove-siamo', en: '/location' },
    '/reservations': { it: '/prenota', en: '/book' },
    '/reservations/sent': { it: '/prenota/inviata', en: '/book/sent' },
    '/privacy': '/privacy',
    '/cookies': { it: '/cookie', en: '/cookies' },
  },
})

export type AppPathname = keyof typeof routing.pathnames

export const isLocale = (value: unknown): value is Locale =>
  typeof value === 'string' && (LOCALES as readonly string[]).includes(value)
