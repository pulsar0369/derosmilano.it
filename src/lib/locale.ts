import 'server-only'

import { hasLocale } from 'next-intl'
import { setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'

import { routing, type Locale } from '@/i18n/routing'

export type LocaleParams = { params: Promise<{ locale: string }> }

/** Reads and validates the locale of a page, enabling static rendering for it. */
export const resolveLocale = async (params: LocaleParams['params']): Promise<Locale> => {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)
  return locale
}
