import type { CollectionConfig } from 'payload'

import { anyone, contentEditors } from '../access'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'
import { sourceNoteField } from '../fields/review'

/**
 * Public website images. Everything here is publicly readable, so never upload
 * private documents. Photos must be real photos of DeRos; anything else must be
 * flagged as a placeholder so it is never presented as an authentic photograph.
 */
export const Media: CollectionConfig = {
  slug: 'media',
  admin: {
    group: 'Website',
    defaultColumns: ['filename', 'alt', 'category', 'isPlaceholder'],
  },
  access: {
    read: anyone,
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
      name: 'alt',
      type: 'text',
      required: true,
      localized: true,
      maxLength: 200,
      admin: { description: 'Describe what the image shows, for screen readers and search engines.' },
    },
    {
      name: 'caption',
      type: 'text',
      localized: true,
      maxLength: 200,
    },
    {
      name: 'category',
      type: 'select',
      options: [
        { label: 'Dishes', value: 'food' },
        { label: 'Interior', value: 'interior' },
        { label: 'Wine & service', value: 'service' },
        { label: 'Exterior', value: 'exterior' },
        { label: 'Brand / logo', value: 'brand' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'credit',
      type: 'text',
      maxLength: 120,
      admin: { position: 'sidebar', description: 'Photographer or source credit, if required.' },
    },
    {
      name: 'isPlaceholder',
      label: 'Placeholder (not an authentic photo of DeRos)',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Tick for stock, illustrative or generated images. They are labelled as such on the site.',
      },
    },
    sourceNoteField,
  ],
  upload: {
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
    focalPoint: true,
  },
}
