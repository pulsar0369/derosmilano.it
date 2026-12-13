import { getTranslations } from 'next-intl/server'

import { ButtonLink } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'
import type { MenuSection } from '@/lib/queries'
import type { HomePage } from '@/payload-types'

/** A taste of each menu section: the first three dishes per category. */
export async function MenuPreview({ section, menu }: { section: HomePage['menuPreview']; menu: MenuSection[] }) {
  if (!menu.length) return null
  const t = await getTranslations('home')

  return (
    <section aria-labelledby="menu-preview-title" className="bg-ivory py-24 md:py-32">
      <Container>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading id="menu-preview-title" eyebrow={section?.eyebrow} heading={section?.heading} text={section?.text} />
          <ButtonLink href="/menu" variant="outline" arrow className="self-start lg:self-auto">
            {t('fullMenu')}
          </ButtonLink>
        </div>
        <div className="mt-16 grid gap-x-16 gap-y-14 md:grid-cols-2">
          {menu.slice(0, 4).map(({ category, items }) => (
            <div key={category.id}>
              <h3 className="flex items-center gap-4 font-sans text-eyebrow font-medium uppercase tracking-[0.24em] text-champagne-deep">
                {category.name}
                <span aria-hidden="true" className="h-px flex-1 bg-champagne/40" />
              </h3>
              <ul className="mt-6 space-y-5">
                {items.slice(0, 3).map((item) => (
                  <li key={item.id}>
                    <p className="font-display text-xl leading-snug md:text-2xl">{item.name}</p>
                    {item.description ? <p className="mt-1 text-sm text-stone-deep">{item.description}</p> : null}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Container>
    </section>
  )
}
