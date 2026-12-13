'use client'

import { useTranslations } from 'next-intl'
import { useActionState } from 'react'

import { submitContact } from '@/actions/contact'
import { initialFormState } from '@/actions/types'

import { FormField } from './FormField'
import { AntiSpamFields, ConsentField, FormError, useErrorText } from './FormHelpers'
import { SubmitButton } from './SubmitButton'

export function ContactForm() {
  const t = useTranslations('contact')
  const tRes = useTranslations('reservation')
  const errorText = useErrorText()
  const [state, formAction] = useActionState(submitContact, initialFormState)
  const errors = state.fieldErrors ?? {}
  const values = state.values ?? {}

  if (state.status === 'success') {
    return (
      <p role="status" className="border-l-2 border-success bg-success/5 px-6 py-5 text-lg text-charcoal">
        {t('success')}
      </p>
    )
  }

  return (
    // noValidate: the server validates every field and returns clear, translated messages.
    <form action={formAction} noValidate className="relative space-y-8">
      <FormError state={state} />
      <div className="grid gap-8 sm:grid-cols-2">
        <FormField label={t('name')} name="name" autoComplete="name" required maxLength={100} defaultValue={values.name} error={errorText(errors.name)} requiredLabel={tRes('required')} />
        <FormField label={t('email')} name="email" type="email" autoComplete="email" required maxLength={254} defaultValue={values.email} error={errorText(errors.email)} requiredLabel={tRes('required')} />
      </div>
      <div className="grid gap-8 sm:grid-cols-2">
        <FormField label={t('phone')} name="phone" type="tel" autoComplete="tel" maxLength={24} defaultValue={values.phone} error={errorText(errors.phone)} />
        <FormField label={t('subject')} name="subject" required maxLength={150} defaultValue={values.subject} error={errorText(errors.subject)} requiredLabel={tRes('required')} />
      </div>
      <FormField kind="textarea" label={t('message')} name="message" rows={6} required maxLength={3000} defaultValue={values.message} error={errorText(errors.message)} requiredLabel={tRes('required')} />
      <ConsentField label={(link) => t.rich('consent', { link })} error={errorText(errors.consent)} />
      <AntiSpamFields />
      <SubmitButton pendingLabel={t('sending')}>{t('submit')}</SubmitButton>
    </form>
  )
}
