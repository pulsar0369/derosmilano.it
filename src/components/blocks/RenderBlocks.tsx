import { getTranslations } from 'next-intl/server'

import { CmsImage } from '@/components/ui/CmsImage'
import { Container } from '@/components/ui/Container'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { cn } from '@/lib/cn'
import type { Page } from '@/payload-types'

import { RichText } from './RichText'

type Blocks = NonNullable<Page['layout']>

/** Renders a page's content blocks. Unknown block types are skipped. */
export async function RenderBlocks({ blocks }: { blocks: Blocks | null | undefined }) {
  if (!blocks?.length) return null
  const tCommon = await getTranslations('common')

  return (
    <>
      {blocks.map((block, index) => {
        if (block.blockType === 'text') {
          return (
            <section key={block.id ?? index} className="py-16 md:py-20">
              <Container>
                <div className="mx-auto max-w-prose">
                  {block.heading ? <h2 className="mb-8 font-display text-3xl md:text-4xl">{block.heading}</h2> : null}
                  <RichText data={block.content} />
                </div>
              </Container>
            </section>
          )
        }
        if (block.blockType === 'imageText') {
          const imageLeft = block.imagePosition === 'left'
          return (
            <section key={block.id ?? index} className="py-16 md:py-24">
              <Container className="grid items-center gap-12 lg:grid-cols-12 lg:gap-8">
                <CmsImage
                  media={block.image}
                  sizes="(min-width: 1024px) 42vw, 100vw"
                  className={cn('aspect-[4/5] w-full lg:col-span-5', imageLeft ? 'lg:order-1' : 'lg:order-2 lg:col-start-8')}
                  placeholderLabel={tCommon('placeholderImage')}
                />
                <div className={cn('lg:col-span-6', imageLeft ? 'lg:order-2 lg:col-start-7' : 'lg:order-1')}>
                  {block.eyebrow ? <Eyebrow className="mb-6">{block.eyebrow}</Eyebrow> : null}
                  {block.heading ? <h2 className="mb-8 font-display text-4xl leading-[1.1] md:text-5xl">{block.heading}</h2> : null}
                  <RichText data={block.content} />
                </div>
              </Container>
            </section>
          )
        }
        return null
      })}
    </>
  )
}
