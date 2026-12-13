import { getTranslations } from 'next-intl/server'

import { ReservationForm } from '@/components/forms/ReservationForm'
import { telHref } from '@/components/location/AddressBlock'
import { ExternalButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'
import { resolveLocale, type LocaleParams } from '@/lib/locale'
import { pageMetadata } from '@/lib/pageMeta'
import { getPage, getReservationSettings, getRestaurantInfo } from '@/lib/queries'
import { reservationOptionsOf, reservationRulesOf } from '@/lib/reservations'

export const revalidate = 3600
export const generateMetadata = pageMetadata('reservations', '/reservations', { it: 'Prenota un tavolo', en: 'Book a table' })

export default async function ReservationsPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params)
  const [page, settings, info, t, tNav, tCommon] = await Promise.all([
    getPage('reservations', locale),
    getReservationSettings(locale),
    getRestaurantInfo(locale),
    getTranslations('reservation'),
    getTranslations('nav'),
    getTranslations('common'),
  ])
  const options = reservationOptionsOf(settings)

  return (
    <>
      <PageHeader eyebrow="DeRos" title={page?.title || tNav('book')} intro={page?.intro} />
      <Container className="py-16 md:py-24">
        <div className={`grid gap-px border border-champagne/30 bg-champagne/30 ${options.external && info.phone ? 'md:grid-cols-2' : ''}`}>
          {options.external ? (
            <section aria-labelledby="book-online" className="bg-offwhite p-8 md:p-12">
              <h2 id="book-online" className="font-display text-3xl md:text-4xl">
                {t('externalTitle')}
              </h2>
              <p className="mt-4 text-stone-deep">{t('externalNote', { provider: options.external.name })}</p>
              <ExternalButtonLink href={options.external.url} className="mt-8" arrow newTabLabel={tCommon('newTab')}>
                {t('externalCta', { provider: options.external.name })}
              </ExternalButtonLink>
            </section>
          ) : null}
          {info.phone ? (
            <section aria-labelledby="book-phone" className="bg-offwhite p-8 md:p-12">
              <h2 id="book-phone" className="font-display text-3xl md:text-4xl">
                {t('phoneTitle')}
              </h2>
              <p className="mt-4 text-stone-deep">{t('callUs', { phone: info.phone })}</p>
              <ExternalButtonLink href={telHref(info.phone)} variant="outline" className="mt-8">
                {info.phone}
              </ExternalButtonLink>
            </section>
          ) : null}
        </div>

        {options.requestForm ? (
          <section aria-labelledby="request-title" className="mx-auto mt-24 max-w-4xl">
            <h2 id="request-title" className="font-display text-4xl md:text-5xl">
              {t('requestTitle')}
            </h2>
            <p className="mb-10 mt-4 max-w-prose text-stone-deep">{t('requestIntro')}</p>
            <ReservationForm rules={reservationRulesOf(settings)} largeGroupNote={settings.largeGroupNote} />
          </section>
        ) : null}
      </Container>
    </>
  )
}
