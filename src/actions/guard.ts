import 'server-only'

import { headers } from 'next/headers'

import { looksLikeBot as isBot } from '@/lib/antiSpam'
import { DEFAULT_LOCALE, isLocale, type Locale } from '@/i18n/routing'
import { getPayloadClient } from '@/lib/payload'
import { clientIp, rateLimit } from '@/lib/rateLimit'

export const field = (formData: FormData, key: string, max = 5000): string => {
  const value = formData.get(key)
  return typeof value === 'string' ? value.slice(0, max) : ''
}

export const localeOf = (formData: FormData): Locale => {
  const value = field(formData, 'locale', 5)
  return isLocale(value) ? value : DEFAULT_LOCALE
}

/** True for submissions that look automated (see lib/antiSpam). */
export const looksLikeBot = (formData: FormData, now = Date.now()): boolean =>
  isBot({ website: field(formData, 'website', 200), startedAt: field(formData, 'startedAt', 20) }, now)

/** Limits submissions per visitor (hashed IP): `limit` per `windowSeconds`. */
export const allowSubmission = async (action: string, limit: number, windowSeconds: number) => {
  const payload = await getPayloadClient()
  const ip = clientIp(await headers())
  return rateLimit(payload, { action, identifier: ip, limit, windowSeconds })
}
