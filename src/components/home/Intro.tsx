import { getTranslations } from 'next-intl/server'

import { ButtonLink } from '@/components/ui/Button'
import { CmsImage } from '@/components/ui/CmsImage'
import { Container } from '@/components/ui/Container'
import { Eyebrow } from '@/components/ui/Eyebrow'
import type { HomePage } from '@/payload-types'

export async function Intro({ intro }: { intro: HomePage['intro'] }) {
  if (!intro?.heading && !intro?.text) return null
  const [t, tCommon] = await Promise.all([getTranslations('home'), getTranslations('common')])

  return (
    <section aria-labelledby="intro-title" className="py-24 md:py-32">
      <Container className="grid items-center gap-12 lg:grid-cols-12 lg:gap-8">
        <CmsImage
          media={intro.image}
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 60vw, 100vw"
          className="image-reveal aspect-[4/5] w-full max-w-md lg:col-span-4"
          placeholderLabel={tCommon('placeholderImage')}
        />
        <div className="lg:col-span-7 lg:col-start-6">
          {intro.eyebrow ? <Eyebrow className="mb-6">{intro.eyebrow}</Eyebrow> : null}
          <h2 id="intro-title" className="font-display text-4xl leading-[1.1] sm:text-5xl lg:text-6xl">
            {intro.heading}
          </h2>
          {intro.text ? <p className="mt-8 max-w-prose text-lg leading-relaxed text-stone-deep">{intro.text}</p> : null}
          <ButtonLink href="/our-story" variant="text" className="mt-8" arrow>
            {t('discoverStory')}
          </ButtonLink>
        </div>
      </Container>
    </section>
  )
}
