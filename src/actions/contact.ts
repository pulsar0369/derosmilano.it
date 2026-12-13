'use server'

import { sendContactNotification } from '@/lib/email'
import { getPayloadClient } from '@/lib/payload'
import { contactSchema, fieldErrorsOf } from '@/lib/validation'

import { allowSubmission, field, localeOf, looksLikeBot } from './guard'
import type { FormState } from './types'

/** Validates, rate-limits and stores a message from the public contact form. */
export async function submitContact(_previous: FormState, formData: FormData): Promise<FormState> {
  const values = {
    name: field(formData, 'name', 200),
    email: field(formData, 'email', 300),
    phone: field(formData, 'phone', 40),
    subject: field(formData, 'subject', 300),
    message: field(formData, 'message', 4000),
  }
  const locale = localeOf(formData)

  // Bots get a neutral answer and nothing is stored.
  if (looksLikeBot(formData)) return { status: 'error', message: 'spam', values }

  const parsed = contactSchema.safeParse({ ...values, consent: field(formData, 'consent', 5) })
  if (!parsed.success) {
    return { status: 'error', message: 'checkFields', fieldErrors: fieldErrorsOf(parsed.error), values }
  }

  try {
    if (!(await allowSubmission('contact', 5, 60 * 60))) return { status: 'error', message: 'rateLimited', values }

    const payload = await getPayloadClient()
    // Public API access to this collection is closed; the server writes after validating everything above.
    await payload.create({
      collection: 'contact-messages',
      overrideAccess: true,
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        phone: parsed.data.phone,
        subject: parsed.data.subject,
        message: parsed.data.message,
        locale,
        consentAt: new Date().toISOString(),
        status: 'new',
      },
    })
    await sendContactNotification(payload, parsed.data)
  } catch (error) {
    console.error('Contact form could not be saved', error)
    return { status: 'error', message: 'generic', values }
  }

  return { status: 'success' }
}
