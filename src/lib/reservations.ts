import type { ReservationSetting } from '@/payload-types'

import { isHttpsUrl, type ReservationRules } from './validation'

/**
 * How guests can reserve, derived from the CMS settings. The frontend only
 * reads this; switching provider never requires code changes.
 */
export type ReservationOptions = {
  /** External booking provider (e.g. SevenRooms): its own system confirms bookings. */
  external: { name: string; url: string } | null
  /** The website's request form (requests are confirmed by staff, never automatically). */
  requestForm: boolean
}

export const externalProviderOf = (settings: Pick<ReservationSetting, 'mode' | 'providerName' | 'providerUrl'>) =>
  settings.mode === 'external' && settings.providerUrl && isHttpsUrl(settings.providerUrl)
    ? { name: settings.providerName || 'online', url: settings.providerUrl }
    : null

export const requestFormEnabled = (settings: Pick<ReservationSetting, 'mode' | 'showRequestForm' | 'providerUrl' | 'providerName'>): boolean =>
  settings.mode === 'request' ||
  (settings.mode === 'external' && (Boolean(settings.showRequestForm) || !externalProviderOf(settings)))

export const reservationOptionsOf = (settings: ReservationSetting): ReservationOptions => ({
  external: externalProviderOf(settings),
  requestForm: requestFormEnabled(settings),
})

export const reservationRulesOf = (settings: ReservationSetting): ReservationRules => {
  const min = Math.max(1, settings.minGuests ?? 1)
  return {
    minGuests: min,
    maxGuests: Math.max(min, settings.maxGuests ?? 8),
    leadTimeHours: Math.max(0, settings.leadTimeHours ?? 0),
    bookingWindowDays: Math.max(1, settings.bookingWindowDays ?? 90),
    timeSlots: (settings.timeSlots ?? []).map((s) => s.time).filter(Boolean),
  }
}
