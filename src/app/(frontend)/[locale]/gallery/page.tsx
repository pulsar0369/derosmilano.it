import { getTranslations } from 'next-intl/server'

import { GalleryGrid, type GalleryItem } from '@/components/gallery/GalleryGrid'
import { imageSrc } from '@/components/ui/CmsImage'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'
import { GALLERY_CATEGORIES } from '@/lib/gallery'
import { resolveLocale, type LocaleParams } from '@/lib/locale'
import { pageMetadata } from '@/lib/pageMeta'
import { getGalleryImages, getPage } from '@/lib/queries'

export const revalidate = 3600
export const generateMetadata = pageMetadata('gallery', '/gallery', { it: 'Galleria', en: 'Gallery' })

export default async function GalleryPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params)
  const [page, images, t, tNav] = await Promise.all([
    getPage('gallery', locale),
    getGalleryImages(locale),
    getTranslations('gallery'),
    getTranslations('nav'),
  ])

  const items: GalleryItem[] = images.flatMap((g) => {
    const media = g.image
    if (!media || typeof media !== 'object' || !media.url || media.isPlaceholder) return []
    return [
      {
        id: g.id,
        src: imageSrc(media.url),
        width: media.width ?? 1600,
        height: media.height ?? 2000,
        alt: media.alt,
        category: g.category,
        objectPosition: `${media.focalX ?? 50}% ${media.focalY ?? 50}%`,
      },
    ]
  })
  const categories = GALLERY_CATEGORIES.filter((c) => items.some((i) => i.category === c))

  return (
    <>
      <PageHeader eyebrow="DeRos" title={page?.title || tNav('gallery')} intro={page?.intro} />
      <Container className="py-16 md:py-24">
        {items.length ? <GalleryGrid items={items} categories={categories} /> : <p className="text-stone-deep">{t('empty')}</p>}
      </Container>
    </>
  )
}
