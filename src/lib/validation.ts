import { z } from 'zod'

import { restaurantNow, type ReservationRules } from './time'

/**
 * Shared input validation, used by the server actions, the client forms and the
 * Payload field validators, so every rule lives in one place.
 *
 * Error messages are translation keys (see `messages/*.json` → `errors`), so the
 * same schema produces Italian or English messages.
 */

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/** Converts any text into a URL-safe slug, e.g. "La Nostra Storia!" -> "la-nostra-storia". */
export const slugify = (value: string): string =>
  value
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s_-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')

export const isValidSlug = (value: unknown): boolean =>
  typeof value === 'string' && value.length <= 80 && SLUG_PATTERN.test(value)

export { isHttpsUrl, isSafeHref } from './href'

export const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/
export const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
/** International or Italian phone numbers: digits, spaces, +, (), -, between 6 and 20 digits. */
export const PHONE_PATTERN = /^\+?[\d\s().-]{6,24}$/

/** Removes control characters (except newlines and tabs) and trims. */
export const cleanText = (value: string): string =>
  value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim()

const text = (min: number, max: number, requiredKey: string, tooLongKey = 'tooLong') =>
  z.string().transform(cleanText).pipe(z.string().min(min, requiredKey).max(max, tooLongKey))

const email = z.string().trim().toLowerCase().max(254, 'emailInvalid').pipe(z.email('emailInvalid'))

const optionalPhone = z
  .string()
  .trim()
  .max(24, 'phoneInvalid')
  .refine(
    (v) => v === '' || (PHONE_PATTERN.test(v) && (v.match(/\d/g)?.length ?? 0) >= 6),
    'phoneInvalid',
  )
  .optional()
  .transform((v) => (v ? v : undefined))

const requiredPhone = z
  .string()
  .trim()
  .min(1, 'phoneRequired')
  .max(24, 'phoneInvalid')
  .refine((v) => PHONE_PATTERN.test(v) && (v.match(/\d/g)?.length ?? 0) >= 6, 'phoneInvalid')

const consent = z.literal('on', { error: 'consentRequired' })

export const contactSchema = z.object({
  name: text(2, 100, 'nameRequired'),
  email,
  phone: optionalPhone,
  subject: text(2, 150, 'subjectRequired'),
  message: text(10, 3000, 'messageTooShort'),
  consent,
})

export type ContactInput = z.infer<typeof contactSchema>

export { restaurantNow, type ReservationRules } from './time'

/** Days since 1970-01-01 for a "YYYY-MM-DD" string, ignoring time zones. */
const dayNumber = (date: string): number => {
  const [y, m, d] = date.split('-').map(Number)
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000)
}

export const isRealDate = (value: string): boolean => {
  if (!DATE_PATTERN.test(value)) return false
  const [y, m, d] = value.split('-').map(Number)
  const date = new Date(Date.UTC(y, m - 1, d))
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d
}

const minutesOf = (time: string): number => {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

/**
 * Builds the reservation-request schema for the current settings.
 * `now` is injectable so the rules can be tested deterministically.
 */
export const reservationSchema = (rules: ReservationRules, now: Date = new Date()) =>
  z
    .object({
      date: z.string().trim().refine(isRealDate, 'dateInvalid'),
      time: z.string().trim().regex(TIME_PATTERN, 'timeInvalid'),
      guests: z.coerce
        .number({ error: 'guestsInvalid' })
        .int('guestsInvalid')
        .min(rules.minGuests, 'guestsInvalid')
        .max(rules.maxGuests, 'guestsTooMany'),
      name: text(2, 100, 'nameRequired'),
      email,
      phone: requiredPhone,
      notes: z
        .string()
        .transform(cleanText)
        .pipe(z.string().max(1000, 'tooLong'))
        .optional()
        .default(''),
      consent,
    })
    .superRefine((value, ctx) => {
      if (rules.timeSlots.length > 0 && !rules.timeSlots.includes(value.time)) {
        ctx.addIssue({ code: 'custom', path: ['time'], message: 'timeInvalid' })
      }
      if (!isRealDate(value.date) || !TIME_PATTERN.test(value.time)) return

      const today = restaurantNow(now)
      const daysAhead = dayNumber(value.date) - dayNumber(today.date)
      if (daysAhead < 0) {
        ctx.addIssue({ code: 'custom', path: ['date'], message: 'dateInPast' })
        return
      }
      if (daysAhead > rules.bookingWindowDays) {
        ctx.addIssue({ code: 'custom', path: ['date'], message: 'dateTooFar' })
        return
      }
      const minutesAhead = daysAhead * 1440 + minutesOf(value.time) - today.minutes
      if (minutesAhead < rules.leadTimeHours * 60) {
        ctx.addIssue({ code: 'custom', path: ['time'], message: 'tooSoon' })
      }
    })

export type ReservationInput = z.infer<ReturnType<typeof reservationSchema>>

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'passwordRequired').max(256, 'tooLong'),
})

/** Turns a Zod error into `{ field: firstMessageKey }` for showing next to form inputs. */
export const fieldErrorsOf = (error: z.ZodError): Record<string, string> => {
  const result: Record<string, string> = {}
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? 'form')
    if (!result[key]) result[key] = issue.message
  }
  return result
}

/** Escapes text for safe inclusion in HTML emails. */
export const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
