import { getTranslations } from 'next-intl/server'

import { ButtonLink } from '@/components/ui/Button'
import { CmsImage } from '@/components/ui/CmsImage'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { cn } from '@/lib/cn'
import type { GalleryImage, HomePage } from '@/payload-types'

/** Six featured photos: a large frame beside four portraits, closed by a full-width band. */
const FRAMES = [
  'col-span-2 aspect-[4/3] md:col-span-2 md:row-span-2 md:aspect-auto',
  'aspect-[4/5]',
  'aspect-[4/5]',
  'aspect-[4/5]',
  'aspect-[4/5]',
  'col-span-2 aspect-[16/9] md:col-span-4 md:aspect-[5/2]',
]

export async function GalleryPreview({
  section,
  images,
}: {
  section: HomePage['gallery']
  images: GalleryImage[]
}) {
  const visible = images.filter((g) => g.image && typeof g.image === 'object').slice(0, 6)
  if (!visible.length) return null
  const [t, tCommon] = await Promise.all([getTranslations('home'), getTranslations('common')])

  return (
    <section aria-labelledby="gallery-preview-title" className="py-24 md:py-32">
      <Container>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            id="gallery-preview-title"
            eyebrow={section?.eyebrow}
            heading={section?.heading}
            text={section?.text}
          />
          <ButtonLink href="/gallery" variant="outline" arrow className="self-start lg:self-auto">
            {t('viewGallery')}
          </ButtonLink>
        </div>
        <ul className="mt-16 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
          {visible.map((item, index) => (
            <li key={item.id} className={cn('relative', FRAMES[index])}>
              <CmsImage
                media={item.image}
                sizes={
                  index === 0
                    ? '(min-width: 768px) 50vw, 100vw'
                    : index === 5
                      ? '100vw'
                      : '(min-width: 768px) 25vw, 50vw'
                }
                className="image-reveal h-full w-full"
                placeholderLabel={tCommon('placeholderImage')}
              />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
