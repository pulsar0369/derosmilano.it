// Restaurant-time helpers. Kept free of heavy dependencies because client components use them.

/** Settings that limit what a reservation request may contain (from the ReservationSettings global). */
export type ReservationRules = {
  minGuests: number
  maxGuests: number
  /** Minimum notice, in hours, between now and the requested time. */
  leadTimeHours: number
  /** How many days ahead requests are accepted. */
  bookingWindowDays: number
  /** Allowed preferred times ("HH:MM"). Empty = any time. */
  timeSlots: string[]
}

/** Current date ("YYYY-MM-DD") and minutes since midnight in the restaurant's time zone. */
export const restaurantNow = (now: Date = new Date(), timeZone = 'Europe/Rome') => {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  )
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
  }
}
