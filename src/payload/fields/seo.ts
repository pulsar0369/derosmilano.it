import type { GroupField } from 'payload'

/** Per-page search-engine and social-sharing fields. Empty values fall back to the page title / site defaults. */
export const seoGroup: GroupField = {
  name: 'meta',
  label: 'SEO',
  type: 'group',
  fields: [
    {
      name: 'title',
      type: 'text',
      localized: true,
      maxLength: 70,
      admin: { description: 'Shown in search results (max ~60 characters). Defaults to the page title.' },
    },
    {
      name: 'description',
      type: 'textarea',
      localized: true,
      maxLength: 170,
      admin: { description: 'Shown under the title in search results (max ~160 characters).' },
    },
    { name: 'image', type: 'upload', relationTo: 'media', admin: { description: 'Image for social sharing.' } },
  ],
}
