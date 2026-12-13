import { getTranslations } from 'next-intl/server'

import { RenderBlocks } from '@/components/blocks/RenderBlocks'
import { BookingBand } from '@/components/layout/BookingBand'
import { PageHeader } from '@/components/ui/PageHeader'
import { resolveLocale, type LocaleParams } from '@/lib/locale'
import { pageMetadata } from '@/lib/pageMeta'
import { getPage } from '@/lib/queries'

export const revalidate = 3600
export const generateMetadata = pageMetadata('our-story', '/our-story', { it: 'La nostra storia', en: 'Our story' })

export default async function OurStoryPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params)
  const [page, t] = await Promise.all([getPage('our-story', locale), getTranslations('nav')])

  return (
    <>
      <PageHeader eyebrow="DeRos" title={page?.title || t('ourStory')} intro={page?.intro} />
      <RenderBlocks blocks={page?.layout} />
      <BookingBand locale={locale} />
    </>
  )
}
