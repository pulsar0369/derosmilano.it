import type { Page } from '@playwright/test'

/** Every public page, in Italian and English. */
export const PAGES = [
  '/',
  '/la-nostra-storia',
  '/menu',
  '/galleria',
  '/contatti',
  '/dove-siamo',
  '/prenota',
  '/privacy',
  '/cookie',
  '/en',
  '/en/our-story',
  '/en/menu',
  '/en/gallery',
  '/en/contact',
  '/en/location',
  '/en/book',
  '/en/privacy',
  '/en/cookies',
]

/** A date a week from today (YYYY-MM-DD), inside the booking window. */
export const dateInDays = (days: number) => {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

/** Forms reject submissions sent faster than a person could type: wait like a person. */
export const humanPause = (page: Page) => page.waitForTimeout(2800)
