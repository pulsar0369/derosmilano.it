import { getTranslations } from 'next-intl/server'

import { BookingBand } from '@/components/layout/BookingBand'
import { AddressBlock, telHref } from '@/components/location/AddressBlock'
import { HoursList } from '@/components/location/HoursList'
import { MapEmbed } from '@/components/location/MapEmbed'
import { JsonLd } from '@/components/seo/JsonLd'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'
import { resolveLocale, type LocaleParams } from '@/lib/locale'
import { pageMetadata } from '@/lib/pageMeta'
import { getOpeningHours, getPage, getReservationSettings, getRestaurantInfo } from '@/lib/queries'
import { buildRestaurantJsonLd } from '@/lib/seo'

export const revalidate = 3600
export const generateMetadata = pageMetadata('location', '/location', { it: 'Dove siamo', en: 'Location' })

export default async function LocationPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params)
  const [page, info, hours, reservations, t, tNav, tHours] = await Promise.all([
    getPage('location', locale),
    getRestaurantInfo(locale),
    getOpeningHours(locale),
    getReservationSettings(locale),
    getTranslations('contact'),
    getTranslations('nav'),
    getTranslations('hours'),
  ])
  const a = info.address
  const query = [info.name, a?.street, a?.postalCode, a?.city].filter(Boolean).join(', ')

  return (
    <>
      <JsonLd data={buildRestaurantJsonLd({ info, hours, reservations, locale })} />
      <PageHeader eyebrow="DeRos" title={page?.title || tNav('location')} intro={page?.intro} />
      <Container className="grid gap-16 py-16 md:py-24 lg:grid-cols-12 lg:gap-8">
        <div className="space-y-10 lg:col-span-4">
          <div>
            <h2 className="eyebrow mb-4 text-champagne-deep">{t('address')}</h2>
            <AddressBlock info={info} className="font-display text-3xl not-italic leading-snug" />
          </div>
          {info.phone ? (
            <div>
              <h2 className="eyebrow mb-4 text-champagne-deep">{t('phoneLabel')}</h2>
              <a href={telHref(info.phone)} className="font-display text-2xl hover:text-champagne-deep">
                {info.phone}
              </a>
            </div>
          ) : null}
          <div>
            <h2 className="eyebrow mb-4 text-champagne-deep">{tHours('title')}</h2>
            <HoursList hours={hours} locale={locale} />
          </div>
        </div>
        <div className="lg:col-span-7 lg:col-start-6">
          {a?.street ? <MapEmbed query={query} name={info.name} mapsUrl={info.mapsUrl} /> : null}
        </div>
      </Container>
      <BookingBand locale={locale} />
    </>
  )
}
