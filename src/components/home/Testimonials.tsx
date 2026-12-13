import { Container } from '@/components/ui/Container'
import { SectionHeading } from '@/components/ui/SectionHeading'
import type { HomePage, Testimonial } from '@/payload-types'

/** Only approved testimonials with the guest's permission reach this component; with none, nothing renders. */
export function Testimonials({ section, items, locale }: { section: HomePage['testimonials']; items: Testimonial[]; locale: string }) {
  if (!items.length) return null
  const dateFormat = new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : 'it-IT', { month: 'long', year: 'numeric' })

  return (
    <section aria-labelledby="testimonials-title" className="py-24 md:py-32">
      <Container>
        <SectionHeading id="testimonials-title" eyebrow={section?.eyebrow} heading={section?.heading} text={section?.text} align="center" />
        <ul className="mt-16 grid gap-12 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <li key={item.id}>
              <figure className="flex h-full flex-col border-t border-champagne/40 pt-8">
                <blockquote className="flex-1 font-display-italic text-2xl font-light italic leading-relaxed">“{item.quote}”</blockquote>
                <figcaption className="mt-6 text-sm text-stone-deep">
                  <span className="font-medium text-charcoal">{item.author}</span>
                  {item.source ? ` · ${item.source}` : ''}
                  {item.date ? ` · ${dateFormat.format(new Date(item.date))}` : ''}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
