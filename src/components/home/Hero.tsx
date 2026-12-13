import { getTranslations } from 'next-intl/server'

import { ButtonLink } from '@/components/ui/Button'
import { CmsImage } from '@/components/ui/CmsImage'
import { Eyebrow } from '@/components/ui/Eyebrow'
import type { HomePage } from '@/payload-types'

export async function Hero({ hero }: { hero: HomePage['hero'] }) {
  const [t, tNav, tCommon] = await Promise.all([getTranslations('home'), getTranslations('nav'), getTranslations('common')])

  return (
    <section aria-labelledby="hero-title" className="on-dark bg-olive text-ivory">
      <div className="grid lg:min-h-[calc(100svh-5rem)] lg:grid-cols-12">
        <div className="flex flex-col justify-center px-5 py-16 sm:px-8 sm:py-20 lg:col-span-5 lg:py-24 lg:pl-12 lg:pr-10 xl:pl-[max(3rem,calc((100vw-84rem)/2+3rem))]">
          {hero?.eyebrow ? <Eyebrow tone="dark" className="reveal mb-8">{hero.eyebrow}</Eyebrow> : null}
          <h1
            id="hero-title"
            className="reveal font-display text-[clamp(3.25rem,9vw,6.75rem)] font-light uppercase leading-[0.92] tracking-[0.02em] [animation-delay:80ms]"
          >
            {hero?.heading || 'DeRos'}
          </h1>
          <svg
            aria-hidden="true"
            viewBox="0 0 240 16"
            className="mt-6 h-4 w-48 text-champagne sm:w-60"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
          >
            <path
              pathLength={1}
              className="wave-draw"
              d="M1 8c10-6 20-6 30 0s20 6 30 0 20-6 30 0 20 6 30 0 20-6 30 0 20 6 30 0 20-6 30 0 20 6 29 0"
            />
          </svg>
          {hero?.text ? (
            <p className="reveal mt-8 max-w-md text-base leading-relaxed text-ivory/80 [animation-delay:160ms] md:text-lg">{hero.text}</p>
          ) : null}
          <div className="reveal mt-10 flex flex-wrap gap-4 [animation-delay:240ms]">
            <ButtonLink href="/reservations" variant="solid" tone="dark">
              {tNav('book')}
            </ButtonLink>
            <ButtonLink href="/menu" variant="outline" tone="dark">
              {t('viewMenu')}
            </ButtonLink>
          </div>
        </div>
        <CmsImage
          media={hero?.image}
          priority
          sizes="(min-width: 1024px) 58vw, 100vw"
          className="h-[62svh] min-h-80 lg:col-span-7 lg:h-auto"
          imgClassName="hero-zoom"
          placeholderLabel={tCommon('placeholderImage')}
        />
      </div>
    </section>
  )
}
