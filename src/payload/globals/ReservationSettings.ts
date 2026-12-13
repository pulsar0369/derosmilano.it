import type { GlobalConfig } from 'payload'

import { adminFieldLevel, adminOnly, anyone } from '../access'
import { httpsUrlField } from '../fields/link'
import { revalidateGlobal } from '../hooks/revalidate'
import { TIME_PATTERN } from '@/lib/validation'

/**
 * How guests reserve. The website never shows availability and never confirms
 * a booking by itself: requests are confirmed by staff, and external providers
 * (e.g. SevenRooms) handle their own confirmations.
 */
export const ReservationSettings: GlobalConfig = {
  slug: 'reservation-settings',
  label: 'Reservation settings',
  admin: { group: 'Settings' },
  access: { read: anyone, update: adminOnly },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      name: 'mode',
      type: 'select',
      required: true,
      defaultValue: 'external',
      options: [
        { label: 'External booking provider (e.g. SevenRooms)', value: 'external' },
        { label: 'Request form on this website', value: 'request' },
        { label: 'Phone only', value: 'phone' },
      ],
    },
    {
      name: 'showRequestForm',
      label: 'Also offer the request form',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        condition: (data) => data?.mode === 'external',
        description: 'Shows the website request form under the booking-provider button.',
      },
    },
    {
      type: 'row',
      admin: { condition: (data) => data?.mode === 'external' },
      fields: [
        { name: 'providerName', type: 'text', maxLength: 60, defaultValue: 'SevenRooms' },
        httpsUrlField('providerUrl', 'Provider booking URL'),
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'minGuests', type: 'number', required: true, defaultValue: 1, min: 1, max: 20 },
        { name: 'maxGuests', type: 'number', required: true, defaultValue: 8, min: 1, max: 100 },
        {
          name: 'leadTimeHours',
          label: 'Minimum notice (hours)',
          type: 'number',
          required: true,
          defaultValue: 3,
          min: 0,
          max: 168,
        },
        {
          name: 'bookingWindowDays',
          label: 'Accept requests up to (days ahead)',
          type: 'number',
          required: true,
          defaultValue: 90,
          min: 1,
          max: 365,
        },
      ],
    },
    {
      name: 'timeSlots',
      label: 'Preferred times offered in the form',
      type: 'array',
      maxRows: 40,
      admin: { description: 'These are options for a preference, not guaranteed availability.' },
      fields: [
        {
          name: 'time',
          type: 'text',
          required: true,
          validate: (value: string | null | undefined) => (value && TIME_PATTERN.test(value)) || 'Use HH:MM',
        },
      ],
    },
    {
      name: 'largeGroupNote',
      type: 'textarea',
      localized: true,
      maxLength: 300,
      admin: { description: 'Shown next to the guests field, e.g. "For groups over 8, please call us".' },
    },
    {
      name: 'notifyEmails',
      label: 'Send new requests to',
      type: 'array',
      maxRows: 5,
      // Staff email addresses are never exposed to the public API.
      access: { read: adminFieldLevel, update: adminFieldLevel },
      fields: [{ name: 'email', type: 'email', required: true }],
    },
    {
      name: 'privacyVersion',
      type: 'text',
      maxLength: 40,
      defaultValue: 'draft-2026-12',
      admin: { description: 'Stored with each request as proof of which privacy notice the guest accepted.' },
    },
  ],
}
