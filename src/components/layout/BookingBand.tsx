import { getTranslations } from 'next-intl/server'

import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import type { Locale } from '@/i18n/routing'
import { getRestaurantInfo } from '@/lib/queries'

/** Closing call to action on inner pages. */
export async function BookingBand({ locale }: { locale: Locale }) {
  const [tNav, tHome, info] = await Promise.all([getTranslations('nav'), getTranslations('home'), getRestaurantInfo(locale)])
  const place = [info.address?.street, info.address?.city].filter(Boolean).join(', ')
  return (
    <section className="border-t border-champagne/30 bg-ivory py-20 md:py-24">
      <Container className="flex flex-col items-start gap-8 md:flex-row md:items-center md:justify-between">
        <p className="max-w-xl font-display text-3xl leading-snug md:text-4xl">
          {info.name}
          {place ? ` · ${place}` : ''}
        </p>
        <div className="flex flex-wrap gap-4">
          <ButtonLink href="/reservations" arrow>
            {tNav('book')}
          </ButtonLink>
          <ButtonLink href="/menu" variant="outline">
            {tHome('viewMenu')}
          </ButtonLink>
        </div>
      </Container>
    </section>
  )
}
