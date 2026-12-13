import 'server-only'

import type { Payload } from 'payload'

import type { Locale } from '@/i18n/routing'

import type { ContactInput, ReservationInput } from './validation'
import { escapeHtml } from './validation'

const row = (label: string, value: string | number | undefined) =>
  value === undefined || value === '' ? '' : `<tr><td style="padding:4px 12px 4px 0;color:#5f5f55">${escapeHtml(label)}</td><td style="padding:4px 0">${escapeHtml(String(value))}</td></tr>`

const layout = (title: string, body: string) =>
  `<div style="font-family:Arial,sans-serif;color:#252520;max-width:560px"><h1 style="font-family:Georgia,serif;font-weight:normal">${escapeHtml(title)}</h1>${body}</div>`

/** Staff notification addresses from Reservation settings (staff-only field, read with full access). */
const staffRecipients = async (payload: Payload): Promise<string[]> => {
  const settings = await payload.findGlobal({ slug: 'reservation-settings', depth: 0, overrideAccess: true })
  return (settings.notifyEmails ?? []).map((e) => e.email).filter(Boolean)
}

/**
 * Sends a message and never throws: a failed email must not lose the request,
 * which is already saved in the CMS. Failures are logged for staff.
 */
const safeSend = async (payload: Payload, message: { to: string | string[]; subject: string; html: string; replyTo?: string }) => {
  try {
    await payload.sendEmail(message)
    return true
  } catch (error) {
    payload.logger.error({ err: error, msg: `Email "${message.subject}" could not be sent` })
    return false
  }
}

const COPY = {
  it: {
    guestSubject: 'Abbiamo ricevuto la tua richiesta di prenotazione · DeRos',
    guestTitle: 'Richiesta ricevuta',
    guestIntro: 'Grazie, abbiamo ricevuto la tua richiesta di prenotazione.',
    guestNotConfirmed:
      '<strong>Attenzione: la prenotazione non è ancora confermata.</strong> Ti contatteremo al più presto per confermare la disponibilità.',
    date: 'Data',
    time: 'Orario preferito',
    guests: 'Ospiti',
    name: 'Nome',
    phone: 'Telefono',
    email: 'Email',
    notes: 'Note',
  },
  en: {
    guestSubject: 'We received your reservation request · DeRos',
    guestTitle: 'Request received',
    guestIntro: 'Thank you, we have received your reservation request.',
    guestNotConfirmed:
      '<strong>Please note: your reservation is not confirmed yet.</strong> We will contact you shortly to confirm availability.',
    date: 'Date',
    time: 'Preferred time',
    guests: 'Guests',
    name: 'Name',
    phone: 'Phone',
    email: 'Email',
    notes: 'Notes',
  },
} as const

export async function sendReservationEmails(payload: Payload, request: ReservationInput, locale: Locale) {
  const c = COPY[locale]
  const details = `<table>${row(c.date, request.date)}${row(c.time, request.time)}${row(c.guests, request.guests)}${row(c.name, request.name)}${row(c.phone, request.phone)}${row(c.email, request.email)}${row(c.notes, request.notes)}</table>`

  const staff = await staffRecipients(payload)
  if (staff.length) {
    await safeSend(payload, {
      to: staff,
      replyTo: request.email,
      subject: `Nuova RICHIESTA di prenotazione (da confermare): ${request.date} ${request.time}, ${request.guests} pers.`,
      html: layout(
        'Nuova richiesta di prenotazione',
        `<p>Una richiesta è arrivata dal sito. <strong>Non è confermata</strong>: contatta l'ospite e aggiorna lo stato nel pannello di amministrazione.</p>${details}`,
      ),
    })
  } else {
    payload.logger.warn('No staff notification address set in Reservation settings: the request is only visible in the admin panel.')
  }

  await safeSend(payload, {
    to: request.email,
    subject: c.guestSubject,
    html: layout(c.guestTitle, `<p>${c.guestIntro}</p><p>${c.guestNotConfirmed}</p>${details}`),
  })
}

export async function sendContactNotification(payload: Payload, message: ContactInput) {
  const staff = await staffRecipients(payload)
  if (!staff.length) return
  await safeSend(payload, {
    to: staff,
    replyTo: message.email,
    subject: `Nuovo messaggio dal sito: ${message.subject}`,
    html: layout(
      'Nuovo messaggio dal sito',
      `<table>${row('Nome', message.name)}${row('Email', message.email)}${row('Telefono', message.phone)}${row('Oggetto', message.subject)}</table><p style="white-space:pre-wrap">${escapeHtml(message.message)}</p>`,
    ),
  })
}
