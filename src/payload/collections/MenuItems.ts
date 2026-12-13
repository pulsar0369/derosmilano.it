import type { CollectionConfig } from 'payload'

import { contentEditors, publicMenuItems } from '../access'
import { sourceNoteField } from '../fields/review'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'
import { ALLERGENS, DIETARY_LABELS } from '@/lib/menu'

/**
 * A dish or drink. It appears on the website only when it is published,
 * confirmed by the restaurant ("verified") and available.
 * Prices are optional: never enter a price the restaurant has not confirmed.
 */
export const MenuItems: CollectionConfig = {
  slug: 'menu-items',
  labels: { singular: 'Menu item', plural: 'Menu items' },
  admin: {
    group: 'Menu',
    useAsTitle: 'name',
    defaultColumns: ['name', 'category', 'price', 'verified', 'available', 'featured', '_status'],
    listSearchableFields: ['name'],
  },
  defaultSort: 'order',
  versions: { drafts: true, maxPerDoc: 20 },
  access: {
    read: publicMenuItems,
    create: contentEditors,
    update: contentEditors,
    delete: contentEditors,
  },
  hooks: {
    afterChange: [revalidateAfterChange],
    afterDelete: [revalidateAfterDelete],
  },
  fields: [
    { name: 'name', type: 'text', required: true, localized: true, maxLength: 160 },
    { name: 'description', type: 'textarea', localized: true, maxLength: 600 },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'menu-categories',
      required: true,
      index: true,
    },
    {
      type: 'row',
      fields: [
        {
          name: 'price',
          type: 'number',
          min: 0,
          max: 10000,
          admin: {
            step: 0.5,
            description: 'In euro. Leave empty if the restaurant has not confirmed a price.',
          },
        },
        {
          name: 'priceNote',
          type: 'text',
          localized: true,
          maxLength: 80,
          admin: { description: 'e.g. "prezzo di mercato", "per persona", "all\'etto".' },
        },
      ],
    },
    {
      name: 'allergens',
      type: 'select',
      hasMany: true,
      options: ALLERGENS.map((value) => ({ label: value, value })),
      admin: { description: 'EU Regulation 1169/2011 allergens. Only confirmed information.' },
    },
    {
      name: 'dietary',
      type: 'select',
      hasMany: true,
      options: DIETARY_LABELS.map((value) => ({ label: value, value })),
    },
    { name: 'image', type: 'upload', relationTo: 'media' },
    {
      name: 'verified',
      label: 'Confirmed by the restaurant',
      type: 'checkbox',
      defaultValue: false,
      index: true,
      admin: {
        position: 'sidebar',
        description: 'Only confirmed items are shown on the website.',
      },
    },
    {
      name: 'available',
      type: 'checkbox',
      defaultValue: true,
      index: true,
      admin: { position: 'sidebar', description: 'Untick to hide temporarily (e.g. out of season).' },
    },
    { name: 'seasonal', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
    {
      name: 'featured',
      label: 'Show on the homepage',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
    { name: 'order', type: 'number', defaultValue: 0, index: true, admin: { position: 'sidebar' } },
    sourceNoteField,
  ],
}
