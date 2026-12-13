import { jsonLdString } from '@/lib/seo'

/** Structured data for search engines (escaped so CMS text cannot break out of the script tag). */
export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(data) }} />
}
