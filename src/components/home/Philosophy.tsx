import { getTranslations } from 'next-intl/server'

import { CmsImage } from '@/components/ui/CmsImage'
import { Eyebrow } from '@/components/ui/Eyebrow'
import type { HomePage } from '@/payload-types'

export async function Philosophy({ section }: { section: HomePage['philosophy'] }) {
  if (!section?.heading && !section?.text) return null
  const tCommon = await getTranslations('common')

  return (
    <section aria-labelledby="philosophy-title" className="on-dark bg-olive text-ivory">
      <div className="grid lg:grid-cols-2">
        <CmsImage
          media={section.image}
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="image-reveal aspect-[4/3] lg:aspect-auto lg:min-h-[44rem]"
          placeholderLabel={tCommon('placeholderImage')}
        />
        <div className="flex items-center px-5 py-20 sm:px-8 lg:px-16 lg:py-28 xl:pr-[max(4rem,calc((100vw-84rem)/2+3rem))]">
          <div className="max-w-xl">
            {section.eyebrow ? <Eyebrow tone="dark" className="mb-8">{section.eyebrow}</Eyebrow> : null}
            <h2 id="philosophy-title" className="font-display text-4xl leading-[1.1] sm:text-5xl">
              {section.heading}
            </h2>
            {section.text ? (
              <p className="mt-8 font-display-italic text-2xl font-light italic leading-relaxed text-ivory/85 md:text-[1.75rem]">{section.text}</p>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}
