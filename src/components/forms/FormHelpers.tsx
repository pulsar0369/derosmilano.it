'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useEffect, useRef, type ReactNode } from 'react'

import type { FormState } from '@/actions/types'
import { Link } from '@/i18n/navigation'

/** Translates an error key from a server action (unknown keys fall back to a generic message). */
export function useErrorText() {
  const t = useTranslations('errors')
  return (key: string | undefined) => {
    if (!key) return undefined
    return t.has(key as never) ? t(key as never) : t('generic')
  }
}

/** Announces the form's overall error to screen readers. */
export function FormError({ state }: { state: FormState }) {
  const errorText = useErrorText()
  if (state.status !== 'error' || !state.message) return null
  return (
    <p role="alert" className="border-l-2 border-error bg-error/5 px-4 py-3 text-sm text-error">
      {errorText(state.message)}
    </p>
  )
}

/** Hidden fields: locale, form start time and a honeypot that people never see or fill in. */
export function AntiSpamFields() {
  const locale = useLocale()
  const startedRef = useRef<HTMLInputElement>(null)

  // Record when the form appeared, and write it again on every submit
  // (React resets form fields after each server-action submission).
  useEffect(() => {
    const input = startedRef.current
    const form = input?.form
    if (!input || !form) return
    const startedAt = String(Date.now())
    const stamp = () => {
      input.value = startedAt
    }
    stamp()
    form.addEventListener('submit', stamp, true)
    return () => form.removeEventListener('submit', stamp, true)
  }, [])

  return (
    <>
      <input type="hidden" name="locale" value={locale} />
      <input ref={startedRef} type="hidden" name="startedAt" defaultValue="" />
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="field-website">Website</label>
        <input id="field-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
    </>
  )
}

/** Required privacy-consent checkbox with a link to the privacy notice. */
export function ConsentField({ label, error }: { label: (link: (chunks: ReactNode) => ReactNode) => ReactNode; error?: string }) {
  const id = 'field-consent'
  return (
    <div>
      <div className="flex items-start gap-3">
        <input
          id={id}
          name="consent"
          type="checkbox"
          required
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-1 size-5 shrink-0 accent-olive"
        />
        <label htmlFor={id} className="text-sm leading-relaxed text-stone-deep">
          {label((chunks) => (
            <Link href="/privacy" target="_blank" className="text-champagne-deep underline underline-offset-4">
              {chunks}
            </Link>
          ))}
        </label>
      </div>
      {error ? (
        <p id={`${id}-error`} className="mt-2 text-sm text-error">
          {error}
        </p>
      ) : null}
    </div>
  )
}
