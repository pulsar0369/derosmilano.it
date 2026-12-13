'use client'

import { useTranslations } from 'next-intl'
import { useActionState, useSyncExternalStore } from 'react'

import { submitReservation } from '@/actions/reservation'
import { initialFormState } from '@/actions/types'
import { restaurantNow, type ReservationRules } from '@/lib/time'

import { FormField } from './FormField'
import { AntiSpamFields, ConsentField, FormError, useErrorText } from './FormHelpers'
import { SubmitButton } from './SubmitButton'

const noSubscription = () => () => {}

const addDays = (date: string, days: number) => {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10)
}

/**
 * Reservation REQUEST form. The times offered are preferences, not availability;
 * the request is confirmed (or not) by the restaurant afterwards.
 */
export function ReservationForm({ rules, largeGroupNote }: { rules: ReservationRules; largeGroupNote?: string | null }) {
  const t = useTranslations('reservation')
  const errorText = useErrorText()
  const [state, formAction] = useActionState(submitReservation, initialFormState)
  const errors = state.fieldErrors ?? {}
  const values = state.values ?? {}

  // Date limits come from the visitor's browser (the page itself is cached), in the restaurant's time zone.
  // The server render has no limits; the server action validates the date in any case.
  const today = useSyncExternalStore(noSubscription, () => restaurantNow().date, () => undefined)
  const range = today ? { min: today, max: addDays(today, rules.bookingWindowDays) } : {}

  const guestOptions = Array.from({ length: rules.maxGuests - rules.minGuests + 1 }, (_, i) => rules.minGuests + i)
  const req = t('required')

  return (
    <form action={formAction} noValidate className="relative space-y-8">
      <p className="border-l-2 border-champagne bg-ivory/60 px-5 py-4 text-sm leading-relaxed text-charcoal">{t('disclaimer')}</p>
      <FormError state={state} />

      <div className="grid gap-8 sm:grid-cols-3">
        <FormField label={t('date')} name="date" type="date" required min={range.min} max={range.max} defaultValue={values.date} error={errorText(errors.date)} requiredLabel={req} />
        {rules.timeSlots.length ? (
          <FormField kind="select" label={t('time')} name="time" required defaultValue={values.time ?? ''} error={errorText(errors.time)} requiredLabel={req}>
            <option value="" disabled>
              {t('timePlaceholder')}
            </option>
            {rules.timeSlots.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </FormField>
        ) : (
          <FormField label={t('time')} name="time" type="time" required defaultValue={values.time} error={errorText(errors.time)} requiredLabel={req} />
        )}
        <FormField
          kind="select"
          label={t('guests')}
          name="guests"
          required
          defaultValue={values.guests ?? String(Math.min(Math.max(2, rules.minGuests), rules.maxGuests))}
          error={errorText(errors.guests)}
          hint={largeGroupNote ?? undefined}
          requiredLabel={req}
        >
          {guestOptions.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </FormField>
      </div>

      <div className="grid gap-8 sm:grid-cols-3">
        <FormField label={t('name')} name="name" autoComplete="name" required maxLength={100} defaultValue={values.name} error={errorText(errors.name)} requiredLabel={req} />
        <FormField label={t('email')} name="email" type="email" autoComplete="email" required maxLength={254} defaultValue={values.email} error={errorText(errors.email)} requiredLabel={req} />
        <FormField label={t('phone')} name="phone" type="tel" autoComplete="tel" required maxLength={24} defaultValue={values.phone} error={errorText(errors.phone)} requiredLabel={req} />
      </div>

      <FormField kind="textarea" label={t('notes')} name="notes" rows={4} maxLength={1000} defaultValue={values.notes} error={errorText(errors.notes)} hint={t('notesHint')} />
      <ConsentField label={(link) => t.rich('consent', { link })} error={errorText(errors.consent)} />
      <AntiSpamFields />
      <SubmitButton pendingLabel={t('sending')}>{t('submit')}</SubmitButton>
    </form>
  )
}
