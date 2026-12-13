import type { CollectionConfig } from 'payload'

import { anyone, contentEditors } from '../access'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'
import { GALLERY_CATEGORIES } from '@/lib/gallery'

export const GalleryImages: CollectionConfig = {
  slug: 'gallery-images',
  labels: { singular: 'Gallery image', plural: 'Gallery' },
  admin: {
    group: 'Website',
    defaultColumns: ['image', 'category', 'order', 'featured'],
    useAsTitle: 'title',
  },
  defaultSort: 'order',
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
      name: 'title',
      type: 'text',
      maxLength: 80,
      admin: { description: 'Internal label for the admin list.' },
    },
    { name: 'image', type: 'upload', relationTo: 'media', required: true },
    {
      name: 'category',
      type: 'select',
      required: true,
      options: GALLERY_CATEGORIES.map((value) => ({ label: value, value })),
      index: true,
    },
    {
      name: 'featured',
      label: 'Show on the homepage',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
    { name: 'order', type: 'number', defaultValue: 0, index: true, admin: { position: 'sidebar' } },
  ],
}
