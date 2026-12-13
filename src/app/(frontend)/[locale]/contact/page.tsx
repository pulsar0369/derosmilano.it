import { getTranslations } from 'next-intl/server'

import { ContactForm } from '@/components/forms/ContactForm'
import { restaurantWhatsappHref, WhatsAppIcon } from '@/components/contact/WhatsApp'
import { AddressBlock, telHref } from '@/components/location/AddressBlock'
import { HoursList } from '@/components/location/HoursList'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'
import { resolveLocale, type LocaleParams } from '@/lib/locale'
import { pageMetadata } from '@/lib/pageMeta'
import { getOpeningHours, getPage, getRestaurantInfo, getSocialLinks } from '@/lib/queries'
import { isHttpsUrl } from '@/lib/validation'

export const revalidate = 3600
export const generateMetadata = pageMetadata('contact', '/contact', {
  it: 'Contatti',
  en: 'Contact',
})

const PLATFORM_NAMES: Record<string, string> = {
  instagram: 'Instagram',
  facebook: 'Facebook',
  tiktok: 'TikTok',
  tripadvisor: 'Tripadvisor',
  other: 'Web',
}

export default async function ContactPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params)
  const [page, info, hours, social, t, tNav, tHours, tCommon] = await Promise.all([
    getPage('contact', locale),
    getRestaurantInfo(locale),
    getOpeningHours(locale),
    getSocialLinks(),
    getTranslations('contact'),
    getTranslations('nav'),
    getTranslations('hours'),
    getTranslations('common'),
  ])
  const links = (social.links ?? []).filter((l) => isHttpsUrl(l.url))
  const [whatsapp, tWhatsapp] = await Promise.all([
    restaurantWhatsappHref(info),
    getTranslations('whatsapp'),
  ])

  return (
    <>
      <PageHeader eyebrow="DeRos" title={page?.title || tNav('contact')} intro={page?.intro} />
      <Container className="grid gap-16 py-16 md:py-24 lg:grid-cols-12 lg:gap-8">
        <aside className="space-y-10 lg:col-span-4" aria-label={t('details')}>
          <div>
            <h2 className="eyebrow mb-4 text-champagne-deep">{t('address')}</h2>
            <AddressBlock info={info} className="font-display text-2xl not-italic leading-snug" />
          </div>
          {info.phone ? (
            <div>
              <h2 className="eyebrow mb-4 text-champagne-deep">{t('phoneLabel')}</h2>
              <a
                href={telHref(info.phone)}
                className="font-display text-2xl hover:text-champagne-deep"
              >
                {info.phone}
              </a>
            </div>
          ) : null}
          {info.email ? (
            <div>
              <h2 className="eyebrow mb-4 text-champagne-deep">{t('emailLabel')}</h2>
              <a
                href={`mailto:${info.email}`}
                className="font-display text-2xl hover:text-champagne-deep"
              >
                {info.email}
              </a>
            </div>
          ) : null}
          {whatsapp ? (
            <div>
              <h2 className="eyebrow mb-4 text-champagne-deep">{tWhatsapp('label')}</h2>
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 font-display text-2xl hover:text-champagne-deep"
              >
                <WhatsAppIcon className="h-5 w-5 shrink-0" />
                {tWhatsapp('chat')}
                <span className="sr-only"> {tCommon('newTab')}</span>
              </a>
            </div>
          ) : null}
          <div>
            <h2 className="eyebrow mb-4 text-champagne-deep">{tHours('title')}</h2>
            <HoursList hours={hours} locale={locale} />
          </div>
          {links.length ? (
            <div>
              <h2 className="eyebrow mb-4 text-champagne-deep">{t('social')}</h2>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.id ?? link.url}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline decoration-champagne/50 underline-offset-4 hover:decoration-champagne-deep"
                    >
                      {PLATFORM_NAMES[link.platform] ?? link.platform}
                      <span className="sr-only"> {tCommon('newTab')}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </aside>
        <section aria-labelledby="contact-form-title" className="lg:col-span-7 lg:col-start-6">
          <h2 id="contact-form-title" className="mb-10 font-display text-4xl md:text-5xl">
            {t('formTitle')}
          </h2>
          <ContactForm />
        </section>
      </Container>
    </>
  )
}
