import type { CollectionConfig } from 'payload'

import { anyone, contentEditors } from '../access'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'
import { isValidSlug, slugify } from '@/lib/validation'

export const MenuCategories: CollectionConfig = {
  slug: 'menu-categories',
  labels: { singular: 'Menu category', plural: 'Menu categories' },
  admin: {
    group: 'Menu',
    useAsTitle: 'name',
    defaultColumns: ['name', 'kind', 'order'],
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
    { name: 'name', type: 'text', required: true, localized: true, maxLength: 80 },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { position: 'sidebar', description: 'Used as the anchor in the menu page, e.g. "primi".' },
      hooks: {
        beforeValidate: [({ value }) => (typeof value === 'string' ? slugify(value) : value)],
      },
      validate: (value: string | null | undefined) =>
        isValidSlug(value) || 'Use lowercase letters, numbers and single hyphens only.',
    },
    { name: 'description', type: 'textarea', localized: true, maxLength: 500 },
    {
      name: 'kind',
      type: 'select',
      required: true,
      defaultValue: 'food',
      options: [
        { label: 'Food', value: 'food' },
        { label: 'Wine', value: 'wine' },
        { label: 'Drinks', value: 'drinks' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'parent',
      type: 'relationship',
      relationTo: 'menu-categories',
      admin: { position: 'sidebar', description: 'Optional: makes this a subcategory.' },
      filterOptions: ({ id }) => (id ? { id: { not_equals: id } } : true),
    },
    { name: 'order', type: 'number', required: true, defaultValue: 0, index: true, admin: { position: 'sidebar' } },
  ],
}
