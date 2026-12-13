import { describe, expect, it } from 'vitest'

import en from '../../messages/en.json'
import it_ from '../../messages/it.json'
import { groupHours, toOpeningHoursSpecification, weekdayName, type DayHours } from '@/lib/hours'
import { formatPrice } from '@/lib/menu'
import { externalProviderOf, requestFormEnabled, reservationRulesOf } from '@/lib/reservations'
import type { ReservationSetting } from '@/payload-types'

const slots = [
  { opens: '12:00', closes: '15:00' },
  { opens: '19:00', closes: '23:00' },
]

describe('opening hours', () => {
  it('groups consecutive days with the same hours', () => {
    const days: DayHours[] = [
      { day: 'monday', closed: true },
      ...(['tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const).map(
        (day) => ({ day, services: slots }),
      ),
    ]
    expect(groupHours(days)).toEqual([
      { from: 'monday', to: 'monday', closed: true, slots: [] },
      { from: 'tuesday', to: 'sunday', closed: false, slots },
    ])
  })

  it('never assumes hours for days missing from the CMS', () => {
    expect(groupHours([{ day: 'friday', services: slots }])).toEqual([
      { from: 'friday', to: 'friday', closed: false, slots },
    ])
    expect(groupHours([])).toEqual([])
  })

  it('creates schema.org entries only for open slots', () => {
    const spec = toOpeningHoursSpecification([
      { day: 'monday', closed: true },
      { day: 'sunday', services: slots },
    ])
    expect(spec).toHaveLength(2)
    expect(spec[0]).toMatchObject({
      dayOfWeek: 'https://schema.org/Sunday',
      opens: '12:00',
      closes: '15:00',
    })
  })

  it('names weekdays in each language', () => {
    expect(weekdayName('monday', 'it')).toBe('lunedì')
    expect(weekdayName('sunday', 'en')).toBe('Sunday')
  })
})

describe('prices', () => {
  it('formats confirmed prices and shows nothing otherwise', () => {
    expect(formatPrice(28, 'it')?.replace(/\s/g, ' ')).toBe('28 €')
    expect(formatPrice(28.5, 'en')).toBe('€28.50')
    expect(formatPrice(null, 'it')).toBeNull()
    expect(formatPrice(undefined, 'it')).toBeNull()
    expect(formatPrice(-1, 'it')).toBeNull()
  })
})

describe('reservation options', () => {
  const settings = (over: Partial<ReservationSetting>) =>
    ({
      id: 1,
      mode: 'external',
      minGuests: 1,
      maxGuests: 8,
      leadTimeHours: 3,
      bookingWindowDays: 90,
      ...over,
    }) as ReservationSetting

  it('uses the external provider only with a valid https URL', () => {
    expect(
      externalProviderOf(
        settings({ providerName: 'SevenRooms', providerUrl: 'https://www.sevenrooms.com/x' }),
      ),
    ).toEqual({ name: 'SevenRooms', url: 'https://www.sevenrooms.com/x' })
    expect(externalProviderOf(settings({ providerUrl: 'javascript:alert(1)' }))).toBeNull()
    expect(
      externalProviderOf(settings({ mode: 'request', providerUrl: 'https://x.example' })),
    ).toBeNull()
  })

  it('shows the request form when chosen, or as a fallback when the provider link is missing', () => {
    expect(requestFormEnabled(settings({ mode: 'request' }))).toBe(true)
    expect(requestFormEnabled(settings({ mode: 'phone' }))).toBe(false)
    expect(
      requestFormEnabled(settings({ providerUrl: 'https://x.example', showRequestForm: false })),
    ).toBe(false)
    expect(requestFormEnabled(settings({ providerUrl: null, showRequestForm: false }))).toBe(true)
  })

  it('sanitises the rules', () => {
    expect(
      reservationRulesOf(settings({ minGuests: 4, maxGuests: 2, timeSlots: [{ time: '20:00' }] })),
    ).toEqual({
      minGuests: 4,
      maxGuests: 4,
      leadTimeHours: 3,
      bookingWindowDays: 90,
      timeSlots: ['20:00'],
    })
  })
})

describe('translations', () => {
  const keys = (obj: object, prefix = ''): string[] =>
    Object.entries(obj).flatMap(([k, v]) =>
      typeof v === 'object' && v ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`],
    )

  it('has the same keys in Italian and English', () => {
    expect(keys(en).sort()).toEqual(keys(it_).sort())
  })

  it('has a message for every validation error key', () => {
    for (const key of [
      'nameRequired',
      'emailInvalid',
      'phoneRequired',
      'phoneInvalid',
      'consentRequired',
      'dateInPast',
      'dateTooFar',
      'tooSoon',
      'timeInvalid',
      'guestsTooMany',
      'rateLimited',
      'spam',
      'unavailable',
    ]) {
      expect(it_.errors).toHaveProperty(key)
      expect(en.errors).toHaveProperty(key)
    }
  })

  it('always tells guests that a request is not a confirmation', () => {
    expect(it_.reservation.disclaimer).toMatch(/non una prenotazione confermata/)
    expect(en.reservation.sentNotConfirmed).toMatch(/not confirmed/)
  })
})

describe('formatFileSize', () => {
  it('formats sizes per locale and hides unknown sizes', async () => {
    const { formatFileSize } = await import('@/lib/menu')
    expect(formatFileSize(1_258_291, 'it')).toBe('1,2 MB')
    expect(formatFileSize(1_258_291, 'en')).toBe('1.2 MB')
    expect(formatFileSize(512_000, 'en')).toBe('500 KB')
    expect(formatFileSize(null, 'en')).toBe('')
  })
})

describe('WhatsApp links', () => {
  it('accepts only international numbers and builds wa.me links', async () => {
    const { whatsappDigits, whatsappHref } = await import('@/lib/whatsapp')
    expect(whatsappDigits('+39 333 123 4567')).toBe('393331234567')
    expect(whatsappDigits('+39 (02) 3651-7680')).toBe('390236517680')
    // never guess a country code, and reject junk or overlong values
    expect(whatsappDigits('333 123 4567')).toBeNull()
    expect(whatsappDigits('+39 333 abc')).toBeNull()
    expect(whatsappDigits('+1234567')).toBeNull()
    expect(whatsappDigits('+1234567890123456')).toBeNull()
    expect(whatsappDigits('')).toBeNull()
    expect(whatsappDigits(null)).toBeNull()

    expect(whatsappHref('+39 333 123 4567')).toBe('https://wa.me/393331234567')
    expect(whatsappHref('+39 333 123 4567', 'Buongiorno, un tavolo & più?')).toBe(
      'https://wa.me/393331234567?text=Buongiorno%2C%20un%20tavolo%20%26%20pi%C3%B9%3F',
    )
    expect(whatsappHref('+39 333 123 4567', '   ')).toBe('https://wa.me/393331234567')
    expect(whatsappHref(undefined, 'Ciao')).toBeNull()
  })
})
