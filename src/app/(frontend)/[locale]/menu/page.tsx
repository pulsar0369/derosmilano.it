import { getTranslations } from 'next-intl/server'

import { RenderBlocks } from '@/components/blocks/RenderBlocks'
import { BookingBand } from '@/components/layout/BookingBand'
import { MenuItemRow } from '@/components/menu/MenuItemRow'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'
import { resolveLocale, type LocaleParams } from '@/lib/locale'
import { formatFileSize } from '@/lib/menu'
import { pageMetadata } from '@/lib/pageMeta'
import { getMenu, getPage } from '@/lib/queries'

export const revalidate = 3600
export const generateMetadata = pageMetadata('menu', '/menu', { it: 'Menù', en: 'Menu' })

export default async function MenuPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params)
  const [page, menu, t, tNav] = await Promise.all([
    getPage('menu', locale),
    getMenu(locale),
    getTranslations('menu'),
    getTranslations('nav'),
  ])

  // Optional PDF uploaded by staff for this language; the online menu above stays the main version.
  const pdf =
    typeof page?.menuPdf === 'object' && page.menuPdf?.url
      ? { url: page.menuPdf.url, filesize: page.menuPdf.filesize }
      : null

  return (
    <>
      <PageHeader eyebrow="DeRos" title={page?.title || tNav('menu')} intro={page?.intro} />

      {menu.length ? (
        <>
          <nav
            aria-label={t('categories')}
            className="sticky top-20 z-30 border-b border-champagne/25 bg-offwhite/95 backdrop-blur"
          >
            <Container>
              <ul className="-mx-2 flex gap-2 overflow-x-auto py-3 text-xs font-medium uppercase tracking-wide-caps">
                {menu.map(({ category }) => (
                  <li key={category.id} className="shrink-0">
                    <a
                      href={`#${category.slug}`}
                      className="inline-flex min-h-11 items-center px-3 text-stone-deep transition-colors hover:text-charcoal"
                    >
                      {category.name}
                    </a>
                  </li>
                ))}
              </ul>
            </Container>
          </nav>

          <Container className="py-16 md:py-24">
            {pdf ? (
              <p className="mx-auto mb-12 max-w-4xl text-right">
                <a
                  href={pdf.url}
                  download
                  className="text-sm font-medium uppercase tracking-wide-caps text-champagne-deep underline-offset-4 hover:underline"
                >
                  {t('downloadPdf')}
                  {pdf.filesize ? ` (${formatFileSize(pdf.filesize, locale)})` : ''}
                </a>
              </p>
            ) : null}
            <div className="mx-auto max-w-4xl space-y-20">
              {menu.map(({ category, items }) => (
                <section
                  key={category.id}
                  id={category.slug}
                  aria-labelledby={`${category.slug}-title`}
                  className="scroll-mt-40"
                >
                  <div className="mb-4 flex items-center gap-6">
                    <h2 id={`${category.slug}-title`} className="font-display text-4xl md:text-5xl">
                      {category.name}
                    </h2>
                    <span aria-hidden="true" className="h-px flex-1 bg-champagne/40" />
                  </div>
                  {category.description ? (
                    <p className="mb-4 max-w-prose text-stone-deep">{category.description}</p>
                  ) : null}
                  <ul>
                    {items.map((item) => (
                      <MenuItemRow key={item.id} item={item} locale={locale} />
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </Container>
        </>
      ) : (
        <Container className="py-24">
          <p className="mx-auto max-w-prose text-center text-lg text-stone-deep">{t('empty')}</p>
        </Container>
      )}

      <div className="bg-ivory/50">
        <RenderBlocks blocks={page?.layout} />
      </div>
      <BookingBand locale={locale} />
    </>
  )
}
