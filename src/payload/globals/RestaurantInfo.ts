import type { GlobalConfig } from 'payload'

import { adminOnly, anyone } from '../access'
import { httpsUrlField } from '../fields/link'
import { sourceNoteField } from '../fields/review'
import { revalidateGlobal } from '../hooks/revalidate'
import { PHONE_PATTERN } from '@/lib/validation'
import { whatsappDigits } from '@/lib/whatsapp'

const confirmedBox = (name: string, label: string) => ({
  name,
  label,
  type: 'checkbox' as const,
  defaultValue: false,
})

/**
 * Core facts about the restaurant. Each group of facts has a "confirmed" box:
 * only confirmed facts are used in structured data for search engines, and
 * anything empty is simply not shown (nothing is ever guessed).
 */
export const RestaurantInfo: GlobalConfig = {
  slug: 'restaurant-info',
  label: 'Restaurant info',
  admin: { group: 'Settings' },
  access: { read: anyone, update: adminOnly },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Identity',
          fields: [
            { name: 'name', type: 'text', required: true, defaultValue: 'DeRos', maxLength: 80 },
            { name: 'tagline', type: 'text', localized: true, maxLength: 120 },
            {
              name: 'description',
              type: 'textarea',
              localized: true,
              maxLength: 300,
              admin: { description: 'Short description used by search engines.' },
            },
            { name: 'cuisine', type: 'text', localized: true, maxLength: 80 },
            { name: 'since', label: 'Open since (year)', type: 'number', min: 1900, max: 2100 },
            {
              name: 'priceRange',
              type: 'select',
              options: ['€', '€€', '€€€', '€€€€'].map((v) => ({ label: v, value: v })),
            },
            { name: 'logo', type: 'upload', relationTo: 'media' },
          ],
        },
        {
          label: 'Address & contact',
          fields: [
            {
              name: 'address',
              type: 'group',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'street', type: 'text', maxLength: 120 },
                    { name: 'postalCode', type: 'text', maxLength: 12 },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'city', type: 'text', maxLength: 80 },
                    {
                      name: 'region',
                      type: 'text',
                      maxLength: 80,
                      admin: { description: 'e.g. MI' },
                    },
                    {
                      name: 'country',
                      type: 'text',
                      maxLength: 2,
                      defaultValue: 'IT',
                      admin: { description: 'ISO code' },
                    },
                  ],
                },
              ],
            },
            {
              name: 'geo',
              type: 'group',
              admin: { description: 'Exact coordinates of the entrance (optional).' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'latitude', type: 'number', min: -90, max: 90 },
                    { name: 'longitude', type: 'number', min: -180, max: 180 },
                  ],
                },
              ],
            },
            {
              name: 'phone',
              type: 'text',
              maxLength: 24,
              admin: { description: 'International format, e.g. +39 02 3651 7680' },
              validate: (value: string | null | undefined) =>
                !value || PHONE_PATTERN.test(value) || 'Enter a valid phone number.',
            },
            { name: 'email', type: 'email' },
            {
              name: 'showWhatsapp',
              label: 'Show the WhatsApp button',
              type: 'checkbox',
              defaultValue: true,
              admin: {
                description:
                  'While no number is set, the button only tells guests that WhatsApp is coming soon and offers phone and contact form instead. Untick to hide it completely.',
              },
            },
            {
              name: 'whatsapp',
              label: 'WhatsApp number',
              type: 'text',
              maxLength: 24,
              admin: {
                description:
                  'Optional. With the country code, e.g. +39 333 123 4567. The WhatsApp chat button appears on the website only when this is filled in: use the restaurant’s own WhatsApp (Business) number, answered by staff.',
              },
              validate: (value: string | null | undefined) =>
                !value ||
                whatsappDigits(value) !== null ||
                'Enter the number with the country code, e.g. +39 333 123 4567.',
            },
            {
              name: 'whatsappMessage',
              label: 'WhatsApp pre-filled message',
              type: 'text',
              localized: true,
              maxLength: 200,
              admin: {
                description:
                  'Text the guest finds ready to send (they can edit it). Leave empty to use the standard greeting.',
              },
            },
            httpsUrlField('mapsUrl', 'Google Maps link'),
          ],
        },
        {
          label: 'Legal',
          fields: [
            { name: 'legalName', label: 'Company legal name', type: 'text', maxLength: 160 },
            { name: 'vatNumber', label: 'P.IVA / VAT number', type: 'text', maxLength: 20 },
            { name: 'registeredOffice', label: 'Registered office', type: 'text', maxLength: 200 },
          ],
        },
        {
          label: 'Confirmation',
          description:
            'Tick only facts the restaurant has confirmed. Unconfirmed facts are left out of search-engine data.',
          fields: [
            {
              name: 'confirmed',
              type: 'group',
              fields: [
                confirmedBox('address', 'Address confirmed'),
                confirmedBox('phone', 'Phone confirmed'),
                confirmedBox('email', 'Email confirmed'),
                confirmedBox('geo', 'Coordinates confirmed'),
                confirmedBox('priceRange', 'Price range confirmed'),
                confirmedBox('since', 'Opening year confirmed'),
                confirmedBox('legal', 'Legal details confirmed'),
              ],
            },
            sourceNoteField,
          ],
        },
      ],
    },
  ],
}
