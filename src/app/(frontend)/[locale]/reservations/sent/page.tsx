import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { resolveLocale, type LocaleParams } from '@/lib/locale'

export const metadata: Metadata = { robots: { index: false, follow: false } }

/** Shown after a reservation request: clearly says it is NOT a confirmed booking. */
export default async function ReservationSentPage({ params }: LocaleParams) {
  await resolveLocale(params)
  const t = await getTranslations('reservation')

  return (
    <Container className="flex min-h-[60vh] flex-col justify-center py-24">
      <div className="max-w-2xl">
        <p className="eyebrow text-champagne-deep">DeRos</p>
        <h1 className="mt-4 font-display text-5xl md:text-6xl">{t('sentTitle')}</h1>
        <p role="status" className="mt-6 text-lg">
          {t('sentBody')}
        </p>
        <p className="mt-6 border-l-2 border-champagne bg-ivory/60 px-5 py-4 font-medium">{t('sentNotConfirmed')}</p>
        <p className="mt-6 text-stone-deep">{t('sentEmail')}</p>
        <ButtonLink href="/" className="mt-10" arrow>
          {t('backHome')}
        </ButtonLink>
      </div>
    </Container>
  )
}
