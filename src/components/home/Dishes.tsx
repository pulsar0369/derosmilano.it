import { getTranslations } from 'next-intl/server'

import { CmsImage } from '@/components/ui/CmsImage'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { ButtonLink } from '@/components/ui/Button'
import { cn } from '@/lib/cn'
import type { HomePage, MenuItem } from '@/payload-types'

/** Dishes marked "Show on the homepage" in the menu (published and confirmed only). */
export async function Dishes({ section, items }: { section: HomePage['dishes']; items: MenuItem[] }) {
  const withImages = items.filter((item) => item.image && typeof item.image === 'object').slice(0, 3)
  if (!withImages.length) return null
  const [t, tCommon] = await Promise.all([getTranslations('home'), getTranslations('common')])

  return (
    <section aria-labelledby="dishes-title" className="bg-ivory py-24 md:py-32">
      <Container>
        <SectionHeading id="dishes-title" eyebrow={section?.eyebrow} heading={section?.heading} text={section?.text} align="center" />
        <ul className="mt-16 grid gap-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-10">
          {withImages.map((item, index) => (
            <li key={item.id} className={cn(index === 1 && 'lg:mt-20', index === 2 && 'sm:col-span-2 sm:mx-auto sm:w-1/2 lg:col-span-1 lg:w-full')}>
              <figure>
                <CmsImage
                  media={item.image}
                  sizes="(min-width: 1024px) 28vw, (min-width: 640px) 45vw, 100vw"
                  className="image-reveal aspect-[4/5] w-full"
                  imgClassName="transition-transform duration-[1.2s] ease-out-soft hover:scale-[1.03]"
                  placeholderLabel={tCommon('placeholderImage')}
                />
                <figcaption className="mt-6">
                  {typeof item.category === 'object' && item.category ? (
                    <p className="eyebrow text-champagne-deep">{item.category.name}</p>
                  ) : null}
                  <h3 className="mt-3 font-display text-2xl leading-snug md:text-[1.75rem]">{item.name}</h3>
                  {item.description ? <p className="mt-2 text-stone-deep">{item.description}</p> : null}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
        <div className="mt-16 text-center">
          <ButtonLink href="/menu" variant="outline" arrow>
            {t('fullMenu')}
          </ButtonLink>
        </div>
      </Container>
    </section>
  )
}
