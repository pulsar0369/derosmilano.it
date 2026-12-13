/** The 14 allergens of EU Regulation 1169/2011, Annex II. */
export const ALLERGENS = [
  'gluten',
  'crustaceans',
  'eggs',
  'fish',
  'peanuts',
  'soybeans',
  'milk',
  'nuts',
  'celery',
  'mustard',
  'sesame',
  'sulphites',
  'lupin',
  'molluscs',
] as const

export type Allergen = (typeof ALLERGENS)[number]

export const DIETARY_LABELS = ['vegetarian', 'vegan', 'glutenFree', 'lactoseFree', 'raw'] as const

export type DietaryLabel = (typeof DIETARY_LABELS)[number]

/**
 * Formats a confirmed price for display, or returns null when there is no price
 * (prices are never guessed: no price means none is shown).
 */
export const formatPrice = (price: number | null | undefined, locale: string): string | null => {
  if (price === null || price === undefined || !Number.isFinite(price) || price < 0) return null
  return new Intl.NumberFormat(locale === 'en' ? 'en-IE' : 'it-IT', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: Number.isInteger(price) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(price)
}

/** "1,2 MB" / "1.2 MB" for a file size in bytes (empty when unknown). */
export const formatFileSize = (bytes: number | null | undefined, locale: string): string => {
  if (!bytes || bytes <= 0) return ''
  const mb = bytes / (1024 * 1024)
  const value = mb >= 1 ? mb : bytes / 1024
  const unit = mb >= 1 ? 'MB' : 'KB'
  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(value)} ${unit}`
}
