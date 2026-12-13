import { getTranslations } from 'next-intl/server'

import { ButtonLink } from '@/components/ui/Button'
import { CmsImage } from '@/components/ui/CmsImage'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'
import type { HomePage } from '@/payload-types'

export async function Experience({ section }: { section: HomePage['experience'] }) {
  if (!section?.heading && !section?.text) return null
  const [tNav, tCommon] = await Promise.all([getTranslations('nav'), getTranslations('common')])
  const images = (section.images ?? []).filter((m) => typeof m === 'object').slice(0, 3)

  return (
    <section aria-labelledby="experience-title" className="overflow-hidden py-24 md:py-32">
      <Container className="grid items-center gap-16 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5">
          <SectionHeading id="experience-title" eyebrow={section.eyebrow} heading={section.heading} text={section.text} />
          <ButtonLink href="/reservations" className="mt-10" arrow>
            {tNav('book')}
          </ButtonLink>
        </div>
        {images.length ? (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:col-span-6 lg:col-start-7">
            <CmsImage
              media={images[0]}
              sizes="(min-width: 1024px) 24vw, 50vw"
              className="image-reveal row-span-2 aspect-[3/5] h-full"
              placeholderLabel={tCommon('placeholderImage')}
            />
            {images.slice(1).map((image) => (
              <CmsImage
                key={typeof image === 'object' ? image.id : image}
                media={image}
                sizes="(min-width: 1024px) 24vw, 50vw"
                className="image-reveal aspect-[4/5]"
                placeholderLabel={tCommon('placeholderImage')}
              />
            ))}
          </div>
        ) : null}
      </Container>
    </section>
  )
}
