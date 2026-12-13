import { RenderBlocks } from '@/components/blocks/RenderBlocks'
import { PageHeader } from '@/components/ui/PageHeader'
import { resolveLocale, type LocaleParams } from '@/lib/locale'
import { pageMetadata } from '@/lib/pageMeta'
import { getPage } from '@/lib/queries'

export const revalidate = 3600
export const generateMetadata = pageMetadata('privacy', '/privacy', { it: 'Informativa privacy', en: 'Privacy notice' })

const FALLBACK: Record<string, string> = { it: 'Informativa privacy', en: 'Privacy notice' }

export default async function PrivacyPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params)
  const page = await getPage('privacy', locale)

  return (
    <>
      <PageHeader title={page?.title || FALLBACK[locale]} intro={page?.intro} />
      <div className="pb-12">
        <RenderBlocks blocks={page?.layout} />
      </div>
    </>
  )
}
