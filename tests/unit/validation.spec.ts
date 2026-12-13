import { describe, expect, it } from 'vitest'

import { looksLikeBot } from '@/lib/antiSpam'
import {
  cleanText,
  contactSchema,
  escapeHtml,
  fieldErrorsOf,
  isHttpsUrl,
  isRealDate,
  isSafeHref,
  reservationSchema,
  restaurantNow,
  slugify,
  type ReservationRules,
} from '@/lib/validation'

describe('links', () => {
  it('accepts safe links and blocks dangerous ones', () => {
    for (const ok of [
      '/menu',
      '#top',
      'https://example.com',
      'mailto:a@b.it',
      'tel:+39 02 3651 7680',
    ])
      expect(isSafeHref(ok)).toBe(true)
    for (const bad of [
      'javascript:alert(1)',
      'data:text/html,x',
      '//evil.com',
      '/\\evil.com',
      '',
      'ftp://x',
    ])
      expect(isSafeHref(bad)).toBe(false)
    expect(isHttpsUrl('https://www.sevenrooms.com/reservations/ristorantederos')).toBe(true)
    expect(isHttpsUrl('http://insecure.example')).toBe(false)
  })
})

describe('text helpers', () => {
  it('slugifies Italian text', () => expect(slugify('La Nostra Storìa!')).toBe('la-nostra-storia'))
  it('removes control characters', () => expect(cleanText('  ciao\u0000\u0007 \n')).toBe('ciao'))
  it('escapes HTML for emails', () =>
    expect(escapeHtml('<b>"Tom" & \'Jerry\'</b>')).toBe(
      '&lt;b&gt;&quot;Tom&quot; &amp; &#39;Jerry&#39;&lt;/b&gt;',
    ))
  it('validates real calendar dates', () => {
    expect(isRealDate('2027-02-28')).toBe(true)
    expect(isRealDate('2027-02-30')).toBe(false)
    expect(isRealDate('28/02/2027')).toBe(false)
  })
})

describe('contact form', () => {
  const valid = {
    name: 'Giulia Rossi',
    email: ' Giulia@Example.IT ',
    phone: '',
    subject: 'Evento privato',
    message: 'Vorrei informazioni per una cena.',
    consent: 'on',
  }

  it('accepts and normalises a valid message', () => {
    const result = contactSchema.parse(valid)
    expect(result.email).toBe('giulia@example.it')
    expect(result.phone).toBeUndefined()
  })

  it('returns translation keys for each invalid field', () => {
    const result = contactSchema.safeParse({
      ...valid,
      name: 'G',
      email: 'nope',
      message: 'short',
      consent: '',
      phone: 'abc',
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(fieldErrorsOf(result.error)).toMatchObject({
        name: 'nameRequired',
        email: 'emailInvalid',
        message: 'messageTooShort',
        consent: 'consentRequired',
        phone: 'phoneInvalid',
      })
    }
  })
})

describe('reservation request', () => {
  const rules: ReservationRules = {
    minGuests: 1,
    maxGuests: 8,
    leadTimeHours: 3,
    bookingWindowDays: 90,
    timeSlots: ['12:30', '20:00'],
  }
  // 10:00 in Milan on 1 March 2027 (CET = UTC+1).
  const now = new Date('2027-03-01T09:00:00Z')
  const base = {
    date: '2027-03-05',
    time: '20:00',
    guests: '2',
    name: 'Marco Bianchi',
    email: 'marco@example.it',
    phone: '+39 333 123 4567',
    notes: '',
    consent: 'on',
  }
  const errorsOf = (input: Record<string, string>) => {
    const result = reservationSchema(rules, now).safeParse(input)
    return result.success ? {} : fieldErrorsOf(result.error)
  }

  it('computes the date and time in the restaurant time zone', () => {
    expect(restaurantNow(now)).toEqual({ date: '2027-03-01', minutes: 600 })
  })

  it('accepts a valid request and coerces guests to a number', () => {
    expect(reservationSchema(rules, now).parse(base).guests).toBe(2)
  })

  it('rejects dates in the past or beyond the booking window', () => {
    expect(errorsOf({ ...base, date: '2027-02-28' }).date).toBe('dateInPast')
    expect(errorsOf({ ...base, date: '2027-12-31' }).date).toBe('dateTooFar')
    expect(errorsOf({ ...base, date: '2027-02-31' }).date).toBe('dateInvalid')
  })

  it('requires the minimum notice', () => {
    expect(errorsOf({ ...base, date: '2027-03-01', time: '12:30' }).time).toBe('tooSoon') // 2.5 h ahead
    expect(errorsOf({ ...base, date: '2027-03-01', time: '20:00' }).time).toBeUndefined()
  })

  it('accepts only the configured times', () => {
    expect(errorsOf({ ...base, time: '18:15' }).time).toBe('timeInvalid')
    expect(errorsOf({ ...base, time: '25:00' }).time).toBe('timeInvalid')
  })

  it('limits the number of guests', () => {
    expect(errorsOf({ ...base, guests: '9' }).guests).toBe('guestsTooMany')
    expect(errorsOf({ ...base, guests: '0' }).guests).toBe('guestsInvalid')
    expect(errorsOf({ ...base, guests: 'many' }).guests).toBe('guestsInvalid')
  })

  it('requires phone and consent', () => {
    expect(errorsOf({ ...base, phone: '' }).phone).toBe('phoneRequired')
    expect(errorsOf({ ...base, consent: '' }).consent).toBe('consentRequired')
  })
})

describe('anti-spam', () => {
  const now = 1_000_000
  it('flags the honeypot, missing timestamps and instant submissions', () => {
    expect(looksLikeBot({ website: 'x', startedAt: '1' }, now)).toBe(true)
    expect(looksLikeBot({ startedAt: '' }, now)).toBe(true)
    expect(looksLikeBot({ startedAt: String(now - 500) }, now)).toBe(true)
  })
  it('lets people through, even with a clock ahead of the server', () => {
    expect(looksLikeBot({ startedAt: String(now - 10_000) }, now)).toBe(false)
    expect(looksLikeBot({ startedAt: String(now + 60_000) }, now)).toBe(false)
  })
})
