'use server'

import { getPathname } from '@/i18n/navigation'
import { redirect } from 'next/navigation'

import { sendReservationEmails } from '@/lib/email'
import { getPayloadClient } from '@/lib/payload'
import { reservationRulesOf, requestFormEnabled } from '@/lib/reservations'
import { fieldErrorsOf, reservationSchema } from '@/lib/validation'

import { allowSubmission, field, localeOf, looksLikeBot } from './guard'
import type { FormState } from './types'

/**
 * Stores a reservation REQUEST. It never confirms a booking and never checks or
 * shows availability: staff confirm each request personally.
 */
export async function submitReservation(_previous: FormState, formData: FormData): Promise<FormState> {
  const values = {
    date: field(formData, 'date', 20),
    time: field(formData, 'time', 10),
    guests: field(formData, 'guests', 5),
    name: field(formData, 'name', 200),
    email: field(formData, 'email', 300),
    phone: field(formData, 'phone', 40),
    notes: field(formData, 'notes', 1200),
  }
  const locale = localeOf(formData)

  if (looksLikeBot(formData)) return { status: 'error', message: 'spam', values }

  const payload = await getPayloadClient()
  const settings = await payload.findGlobal({ slug: 'reservation-settings', depth: 0, overrideAccess: false })
  if (!requestFormEnabled(settings)) return { status: 'error', message: 'unavailable', values }

  const parsed = reservationSchema(reservationRulesOf(settings)).safeParse({ ...values, consent: field(formData, 'consent', 5) })
  if (!parsed.success) {
    return { status: 'error', message: 'checkFields', fieldErrors: fieldErrorsOf(parsed.error), values }
  }

  try {
    if (!(await allowSubmission('reservation', 5, 60 * 60))) return { status: 'error', message: 'rateLimited', values }

    await payload.create({
      collection: 'reservation-requests',
      // Public API access to this collection is closed; the server writes after validating everything above.
      overrideAccess: true,
      data: {
        date: parsed.data.date,
        time: parsed.data.time,
        guests: parsed.data.guests,
        name: parsed.data.name,
        email: parsed.data.email,
        phone: parsed.data.phone,
        notes: parsed.data.notes,
        status: 'requested',
        locale,
        consentAt: new Date().toISOString(),
        privacyVersion: settings.privacyVersion ?? undefined,
      },
    })
    await sendReservationEmails(payload, parsed.data, locale)
  } catch (error) {
    console.error('Reservation request could not be saved', error)
    return { status: 'error', message: 'generic', values }
  }

  // No personal data in the URL.
  redirect(getPathname({ href: '/reservations/sent', locale }))
}
