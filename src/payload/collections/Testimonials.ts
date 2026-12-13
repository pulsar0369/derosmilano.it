import { ValidationError, type CollectionConfig } from 'payload'

import { contentEditors, publicTestimonials } from '../access'
import { revalidateAfterChange, revalidateAfterDelete } from '../hooks/revalidate'

const PERMISSION_REQUIRED = 'A testimonial can only be approved once the guest has given permission to publish it.'

/**
 * Real guest feedback only. Never write or edit a testimonial yourself:
 * it must come from a real guest who agreed to have it published.
 */
export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  admin: {
    group: 'Website',
    useAsTitle: 'author',
    defaultColumns: ['author', 'source', 'date', 'permissionConfirmed', 'approved'],
    description: 'Only genuine guest feedback with documented permission. The section is hidden while none is approved.',
  },
  access: {
    read: publicTestimonials,
    create: contentEditors,
    update: contentEditors,
    delete: contentEditors,
  },
  hooks: {
    beforeValidate: [
      ({ data, originalDoc, req }) => {
        const approved = data?.approved ?? originalDoc?.approved
        const permission = data?.permissionConfirmed ?? originalDoc?.permissionConfirmed
        if (approved && !permission) {
          throw new ValidationError({
            collection: 'testimonials',
            errors: [{ path: 'approved', message: PERMISSION_REQUIRED }],
            req,
          })
        }
        return data
      },
    ],
    afterChange: [revalidateAfterChange],
    afterDelete: [revalidateAfterDelete],
  },
  fields: [
    {
      name: 'quote',
      type: 'textarea',
      required: true,
      localized: true,
      maxLength: 800,
      admin: { description: 'The guest\'s exact words. Translations must be marked as such.' },
    },
    { name: 'author', type: 'text', required: true, maxLength: 80 },
    { name: 'source', type: 'text', maxLength: 80, admin: { description: 'e.g. "Google review", "Email to the restaurant".' } },
    { name: 'date', type: 'date', admin: { date: { pickerAppearance: 'dayOnly' } } },
    {
      name: 'permissionConfirmed',
      label: 'Guest gave permission to publish',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
    {
      name: 'permissionNote',
      type: 'textarea',
      maxLength: 500,
      access: { read: ({ req }) => Boolean(req.user) },
      admin: { position: 'sidebar', description: 'How and when permission was given (staff only).' },
    },
    {
      name: 'approved',
      label: 'Approved for the website',
      type: 'checkbox',
      defaultValue: false,
      index: true,
      admin: { position: 'sidebar' },
    },
  ],
}
