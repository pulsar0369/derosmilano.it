export const WEEKDAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const

export type Weekday = (typeof WEEKDAYS)[number]

export type ServiceSlot = { service?: 'lunch' | 'dinner' | null; opens: string; closes: string }

export type DayHours = { day: Weekday; closed?: boolean | null; services?: ServiceSlot[] | null }

export type HoursGroup = {
  /** First and last day of a run of consecutive days with identical hours. */
  from: Weekday
  to: Weekday
  closed: boolean
  slots: { opens: string; closes: string }[]
}

const signature = (day: DayHours | undefined): string => {
  if (!day || day.closed || !day.services?.length) return 'closed'
  return day.services.map((s) => `${s.opens}-${s.closes}`).join(',')
}

/**
 * Groups consecutive weekdays with identical hours, e.g. Monday–Sunday 12:00–15:00, 19:00–23:00.
 * Days missing from the CMS are treated as unknown and skipped (never assumed closed or open).
 */
export const groupHours = (days: DayHours[] | null | undefined): HoursGroup[] => {
  if (!days?.length) return []
  const byDay = new Map(days.map((d) => [d.day, d]))
  const groups: (HoursGroup & { sig: string })[] = []
  let current: (HoursGroup & { sig: string }) | null = null

  for (const weekday of WEEKDAYS) {
    const day = byDay.get(weekday)
    if (!day) {
      if (current) groups.push(current)
      current = null
      continue
    }
    const sig = signature(day)
    if (current && current.sig === sig) {
      current.to = weekday
      continue
    }
    if (current) groups.push(current)
    current = {
      from: weekday,
      to: weekday,
      closed: sig === 'closed',
      slots: sig === 'closed' ? [] : (day.services ?? []).map(({ opens, closes }) => ({ opens, closes })),
      sig,
    }
  }
  if (current) groups.push(current)
  return groups.map(({ from, to, closed, slots }) => ({ from, to, closed, slots }))
}

/** Localised weekday name, e.g. ("monday", "it") -> "lunedì". */
export const weekdayName = (day: Weekday, locale: string, style: 'long' | 'short' = 'long'): string => {
  // 2024-01-01 was a Monday.
  const date = new Date(Date.UTC(2024, 0, 1 + WEEKDAYS.indexOf(day)))
  return new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : 'it-IT', { weekday: style, timeZone: 'UTC' }).format(date)
}

const SCHEMA_DAYS: Record<Weekday, string> = {
  monday: 'Monday',
  tuesday: 'Tuesday',
  wednesday: 'Wednesday',
  thursday: 'Thursday',
  friday: 'Friday',
  saturday: 'Saturday',
  sunday: 'Sunday',
}

/** schema.org OpeningHoursSpecification entries (one per opening slot). */
export const toOpeningHoursSpecification = (days: DayHours[] | null | undefined) =>
  (days ?? [])
    .filter((d) => !d.closed && d.services?.length)
    .flatMap((d) =>
      (d.services ?? []).map((s) => ({
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: `https://schema.org/${SCHEMA_DAYS[d.day]}`,
        opens: s.opens,
        closes: s.closes,
      })),
    )
