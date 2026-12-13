import type { CollectionConfig } from 'payload'

import { contentEditors, publishedOrStaff } from '../access'
import { pageBlocks } from '../blocks'
import { needsReviewField, sourceNoteField } from '../fields/review'
import { seoGroup } from '../fields/seo'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'
import { PAGE_KEYS } from '@/lib/pages'

/**
 * Text and SEO for each page of the site. The page routes themselves are fixed
 * (so URLs never break); each document fills one of them, chosen by "page".
 */
export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: {
    group: 'Website',
    useAsTitle: 'title',
    defaultColumns: ['title', 'key', 'needsReview', '_status', 'updatedAt'],
  },
  versions: { drafts: true, maxPerDoc: 30 },
  access: {
    read: publishedOrStaff,
    create: contentEditors,
    update: contentEditors,
    delete: contentEditors,
  },
  hooks: {
    afterChange: [revalidateAfterChange],
    afterDelete: [revalidateAfterDelete],
  },
  fields: [
    {
      name: 'key',
      label: 'Page',
      type: 'select',
      required: true,
      unique: true,
      index: true,
      options: PAGE_KEYS.map((value) => ({ label: value, value })),
      admin: { position: 'sidebar' },
    },
    { name: 'title', type: 'text', required: true, localized: true, maxLength: 120 },
    { name: 'intro', type: 'textarea', localized: true, maxLength: 800 },
    { name: 'layout', label: 'Content', type: 'blocks', blocks: pageBlocks },
    {
      name: 'menuPdf',
      label: 'Downloadable menu (PDF)',
      type: 'upload',
      relationTo: 'documents',
      localized: true,
      admin: {
        condition: (data) => data?.key === 'menu',
        description:
          'Optional, one per language (if the English one is empty, the Italian PDF is offered). The online menu stays the main version; only upload a PDF the restaurant has approved.',
      },
    },
    seoGroup,
    needsReviewField(),
    sourceNoteField,
  ],
}
