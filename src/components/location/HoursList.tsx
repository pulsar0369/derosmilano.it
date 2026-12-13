import { getTranslations } from 'next-intl/server'

import type { Locale } from '@/i18n/routing'
import { cn } from '@/lib/cn'
import { groupHours, weekdayName, type DayHours } from '@/lib/hours'
import type { OpeningHour } from '@/payload-types'

/** Opening hours grouped by identical days, e.g. "lunedì – domenica · 12:00–15:00 · 19:00–23:00". */
export async function HoursList({ hours, locale, tone = 'light' }: { hours: OpeningHour; locale: Locale; tone?: 'light' | 'dark' }) {
  const t = await getTranslations('hours')
  const groups = groupHours(hours.days as DayHours[] | null | undefined)
  const muted = tone === 'dark' ? 'text-stone-light' : 'text-stone-deep'

  if (!groups.length) return <p className={muted}>{t('unknown')}</p>

  return (
    <div>
      <dl className="space-y-3">
        {groups.map((group) => (
          <div key={group.from} className="flex flex-wrap justify-between gap-x-6 gap-y-1">
            <dt className="capitalize">
              {weekdayName(group.from, locale)}
              {group.to !== group.from ? ` – ${weekdayName(group.to, locale)}` : ''}
            </dt>
            <dd className={cn('tabular-nums', group.closed && muted)}>
              {group.closed ? t('closed') : group.slots.map((s) => `${s.opens}–${s.closes}`).join(' · ')}
            </dd>
          </div>
        ))}
      </dl>
      {hours.note ? <p className={cn('mt-4 text-sm', muted)}>{hours.note}</p> : null}
    </div>
  )
}
