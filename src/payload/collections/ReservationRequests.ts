import type { CollectionConfig } from 'payload'

import { adminOnly, nobody, reservationStaff } from '../access'

export const RESERVATION_STATUSES = ['requested', 'confirmed', 'declined', 'cancelled', 'noShow'] as const

/**
 * Reservation REQUESTS sent from the website. A request is not a booking:
 * staff confirm or decline it after checking availability.
 *
 * There is no public API access at all. Requests are created only by the
 * validated, rate-limited server action (see src/actions/reservation.ts).
 */
export const ReservationRequests: CollectionConfig = {
  slug: 'reservation-requests',
  labels: { singular: 'Reservation request', plural: 'Reservation requests' },
  admin: {
    group: 'Guests',
    useAsTitle: 'name',
    defaultColumns: ['date', 'time', 'guests', 'name', 'status', 'createdAt'],
    listSearchableFields: ['name', 'email', 'phone'],
    description: 'Requests are NOT confirmed bookings. Contact the guest to confirm, then set the status.',
  },
  defaultSort: '-createdAt',
  access: {
    create: nobody,
    read: reservationStaff,
    update: reservationStaff,
    delete: adminOnly,
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'date', type: 'text', required: true, index: true, admin: { readOnly: true, description: 'YYYY-MM-DD' } },
        { name: 'time', type: 'text', required: true, admin: { readOnly: true } },
        { name: 'guests', type: 'number', required: true, min: 1, max: 100, admin: { readOnly: true } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true, maxLength: 100, admin: { readOnly: true } },
        { name: 'email', type: 'email', required: true, admin: { readOnly: true } },
        { name: 'phone', type: 'text', required: true, maxLength: 24, admin: { readOnly: true } },
      ],
    },
    { name: 'notes', label: 'Guest notes', type: 'textarea', maxLength: 1000, admin: { readOnly: true } },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'requested',
      index: true,
      options: [
        { label: 'Requested (not confirmed)', value: 'requested' },
        { label: 'Confirmed', value: 'confirmed' },
        { label: 'Declined', value: 'declined' },
        { label: 'Cancelled', value: 'cancelled' },
        { label: 'No-show', value: 'noShow' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'staffNotes', type: 'textarea', maxLength: 2000, admin: { position: 'sidebar' } },
    {
      name: 'providerReference',
      type: 'text',
      maxLength: 120,
      admin: { position: 'sidebar', description: 'Booking reference in an external system, if any.' },
    },
    {
      type: 'collapsible',
      label: 'Consent & technical details',
      admin: { initCollapsed: true },
      fields: [
        { name: 'locale', type: 'select', options: ['it', 'en'], admin: { readOnly: true } },
        { name: 'consentAt', label: 'Privacy consent given at', type: 'date', required: true, admin: { readOnly: true } },
        { name: 'privacyVersion', type: 'text', maxLength: 40, admin: { readOnly: true } },
      ],
    },
  ],
}
