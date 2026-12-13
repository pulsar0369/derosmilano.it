import { getTranslations } from 'next-intl/server'

import { restaurantWhatsappHref, WhatsAppIcon } from '@/components/contact/WhatsApp'
import { AddressBlock, telHref } from '@/components/location/AddressBlock'
import { HoursList } from '@/components/location/HoursList'
import { ButtonLink, ExternalButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { Eyebrow } from '@/components/ui/Eyebrow'
import type { Locale } from '@/i18n/routing'
import type { HomePage, OpeningHour, RestaurantInfo } from '@/payload-types'

/** Location and reservation: where we are, when we are open and how to book. */
export async function Visit({
  section,
  info,
  hours,
  locale,
}: {
  section: HomePage['visit']
  info: RestaurantInfo
  hours: OpeningHour
  locale: Locale
}) {
  const [t, tNav, tHours, tContact, tWhatsapp, tCommon, whatsapp] = await Promise.all([
    getTranslations('home'),
    getTranslations('nav'),
    getTranslations('hours'),
    getTranslations('contact'),
    getTranslations('whatsapp'),
    getTranslations('common'),
    restaurantWhatsappHref(info),
  ])

  return (
    <section aria-labelledby="visit-title" className="on-dark bg-olive py-24 text-ivory md:py-32">
      <Container className="grid gap-16 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5">
          {section?.eyebrow ? (
            <Eyebrow tone="dark" className="mb-6">
              {section.eyebrow}
            </Eyebrow>
          ) : null}
          <h2
            id="visit-title"
            className="font-display text-4xl leading-[1.08] sm:text-5xl lg:text-6xl"
          >
            {section?.heading}
          </h2>
          {section?.text ? (
            <p className="mt-6 max-w-md text-lg leading-relaxed text-ivory/80">{section.text}</p>
          ) : null}
          <div className="mt-10 flex flex-wrap gap-4">
            <ButtonLink href="/reservations" variant="solid" tone="dark">
              {tNav('book')}
            </ButtonLink>
            {info.phone ? (
              <ExternalButtonLink href={telHref(info.phone)} variant="outline" tone="dark">
                {info.phone}
              </ExternalButtonLink>
            ) : null}
            {whatsapp ? (
              <ExternalButtonLink
                href={whatsapp}
                variant="outline"
                tone="dark"
                newTabLabel={tCommon('newTab')}
              >
                <WhatsAppIcon className="h-4 w-4" />
                {tWhatsapp('label')}
              </ExternalButtonLink>
            ) : null}
          </div>
        </div>

        <div className="grid gap-12 sm:grid-cols-2 lg:col-span-6 lg:col-start-7">
          <div>
            <h3 className="eyebrow mb-5 font-sans text-champagne-light">{tContact('address')}</h3>
            <AddressBlock info={info} className="font-display text-2xl not-italic leading-snug" />
            <ButtonLink href="/location" variant="text" tone="dark" arrow className="mt-6">
              {t('findUs')}
            </ButtonLink>
          </div>
          <div className="text-ivory/90">
            <h3 className="eyebrow mb-5 font-sans text-champagne-light">{tHours('title')}</h3>
            <HoursList hours={hours} locale={locale} tone="dark" />
          </div>
        </div>
      </Container>
    </section>
  )
}
