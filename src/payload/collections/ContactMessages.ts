import type { CollectionConfig } from 'payload'

import { adminOnly, nobody } from '../access'

/**
 * Messages sent from the contact form. No public API access: they are created
 * only by the validated, rate-limited server action (src/actions/contact.ts).
 */
export const ContactMessages: CollectionConfig = {
  slug: 'contact-messages',
  labels: { singular: 'Contact message', plural: 'Contact messages' },
  admin: {
    group: 'Guests',
    useAsTitle: 'subject',
    defaultColumns: ['subject', 'name', 'email', 'status', 'createdAt'],
    listSearchableFields: ['name', 'email', 'subject'],
  },
  defaultSort: '-createdAt',
  access: {
    create: nobody,
    read: adminOnly,
    update: adminOnly,
    delete: adminOnly,
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true, maxLength: 100, admin: { readOnly: true } },
        { name: 'email', type: 'email', required: true, admin: { readOnly: true } },
        { name: 'phone', type: 'text', maxLength: 24, admin: { readOnly: true } },
      ],
    },
    { name: 'subject', type: 'text', required: true, maxLength: 150, admin: { readOnly: true } },
    { name: 'message', type: 'textarea', required: true, maxLength: 3000, admin: { readOnly: true } },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'new',
      index: true,
      options: [
        { label: 'New', value: 'new' },
        { label: 'Replied', value: 'replied' },
        { label: 'Archived', value: 'archived' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      type: 'collapsible',
      label: 'Consent & technical details',
      admin: { initCollapsed: true },
      fields: [
        { name: 'locale', type: 'select', options: ['it', 'en'], admin: { readOnly: true } },
        { name: 'consentAt', label: 'Privacy consent given at', type: 'date', required: true, admin: { readOnly: true } },
      ],
    },
  ],
}
