import type { ReactNode } from 'react'

import { Container } from './Container'
import { Eyebrow } from './Eyebrow'

/** The opening of every inner page: eyebrow, title (the page's only h1) and introduction. */
export function PageHeader({ eyebrow, title, intro, children }: { eyebrow?: string; title: string; intro?: string | null; children?: ReactNode }) {
  return (
    <section className="on-dark bg-olive text-ivory">
      <Container className="pb-20 pt-20 md:pb-28 md:pt-28">
        {eyebrow ? <Eyebrow tone="dark" className="reveal mb-6">{eyebrow}</Eyebrow> : null}
        <h1 className="reveal max-w-4xl font-display text-5xl leading-[1.02] tracking-display [animation-delay:60ms] sm:text-6xl lg:text-7xl">
          {title}
        </h1>
        {intro ? (
          <p className="reveal mt-8 max-w-2xl text-lg leading-relaxed text-ivory/80 [animation-delay:120ms] md:text-xl">{intro}</p>
        ) : null}
        {children}
      </Container>
    </section>
  )
}
