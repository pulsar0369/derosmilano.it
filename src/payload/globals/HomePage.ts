import type { Field, GlobalConfig } from 'payload'

import { anyone, contentEditors } from '../access'
import { needsReviewField } from '../fields/review'
import { seoGroup } from '../fields/seo'
import { revalidateGlobal } from '../hooks/revalidate'

const section = (name: string, label: string, extra: Field[] = []): Field => ({
  name,
  label,
  type: 'group',
  fields: [
    { name: 'eyebrow', type: 'text', localized: true, maxLength: 60 },
    { name: 'heading', type: 'text', localized: true, maxLength: 160 },
    { name: 'text', type: 'textarea', localized: true, maxLength: 1200 },
    ...extra,
  ],
})

/** Editable text and images of the homepage sections. Lists (dishes, gallery, testimonials) come from their collections. */
export const HomePage: GlobalConfig = {
  slug: 'home-page',
  label: 'Homepage',
  admin: { group: 'Website' },
  access: { read: anyone, update: contentEditors },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Hero & intro',
          fields: [
            section('hero', 'Hero', [{ name: 'image', type: 'upload', relationTo: 'media' }]),
            section('intro', 'Introduction', [{ name: 'image', type: 'upload', relationTo: 'media' }]),
          ],
        },
        {
          label: 'Sections',
          fields: [
            section('dishes', 'Dishes (from menu items marked "Show on the homepage")'),
            section('philosophy', 'Philosophy', [{ name: 'image', type: 'upload', relationTo: 'media' }]),
            section('experience', 'Experience', [
              { name: 'images', type: 'upload', relationTo: 'media', hasMany: true, maxRows: 3 },
            ]),
            section('menuPreview', 'Menu preview'),
            section('testimonials', 'Testimonials (hidden while none is approved)'),
            section('gallery', 'Gallery preview'),
            section('visit', 'Location & reservation'),
          ],
        },
        { label: 'SEO', fields: [seoGroup] },
      ],
    },
    needsReviewField(),
  ],
}
