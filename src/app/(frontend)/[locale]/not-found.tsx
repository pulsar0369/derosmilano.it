import { getTranslations } from 'next-intl/server'

import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'

export default async function NotFound() {
  const t = await getTranslations('notFound')
  return (
    <Container className="flex min-h-[60vh] flex-col items-start justify-center py-24">
      <p className="eyebrow text-champagne-deep">404</p>
      <h1 className="mt-4 font-display text-5xl">{t('title')}</h1>
      <p className="mt-4 text-stone-deep">{t('text')}</p>
      <ButtonLink href="/" className="mt-10" arrow>
        {t('back')}
      </ButtonLink>
    </Container>
  )
}
