import type { GlobalConfig } from 'payload'

import { adminOnly, anyone } from '../access'
import { revalidateGlobal } from '../hooks/revalidate'
import { WEEKDAYS } from '@/lib/hours'
import { TIME_PATTERN } from '@/lib/validation'

const timeField = (name: 'opens' | 'closes') => ({
  name,
  type: 'text' as const,
  required: true,
  admin: { placeholder: '19:00', width: '25%' },
  validate: (value: string | null | undefined) => (value && TIME_PATTERN.test(value)) || 'Use HH:MM, e.g. 19:30',
})

export const OpeningHours: GlobalConfig = {
  slug: 'opening-hours',
  label: 'Opening hours',
  admin: { group: 'Settings' },
  access: { read: anyone, update: adminOnly },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      name: 'confirmed',
      label: 'Hours confirmed by the restaurant',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: 'Unconfirmed hours are shown with the note below and left out of search-engine data.' },
    },
    {
      name: 'note',
      type: 'textarea',
      localized: true,
      maxLength: 300,
      admin: { description: 'Shown under the hours (e.g. "Closed in August").' },
    },
    {
      name: 'days',
      type: 'array',
      maxRows: 7,
      admin: { initCollapsed: false },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'day',
              type: 'select',
              required: true,
              options: WEEKDAYS.map((value) => ({ label: value, value })),
              admin: { width: '40%' },
            },
            { name: 'closed', type: 'checkbox', defaultValue: false, admin: { width: '20%' } },
          ],
        },
        {
          name: 'services',
          type: 'array',
          maxRows: 3,
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'service',
                  type: 'select',
                  options: [
                    { label: 'Lunch', value: 'lunch' },
                    { label: 'Dinner', value: 'dinner' },
                  ],
                  admin: { width: '30%' },
                },
                timeField('opens'),
                timeField('closes'),
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'closures',
      label: 'Holidays & closures',
      type: 'array',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'from', type: 'date', required: true, admin: { date: { pickerAppearance: 'dayOnly' } } },
            { name: 'to', type: 'date', required: true, admin: { date: { pickerAppearance: 'dayOnly' } } },
          ],
        },
        { name: 'label', type: 'text', localized: true, maxLength: 120 },
      ],
    },
  ],
}
