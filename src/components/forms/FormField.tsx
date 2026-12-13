import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'

import { cn } from '@/lib/cn'

type BaseProps = { label: string; name: string; error?: string; hint?: string; requiredLabel?: string }

type InputProps = BaseProps & { kind?: 'input' } & Omit<InputHTMLAttributes<HTMLInputElement>, 'name'>
type TextareaProps = BaseProps & { kind: 'textarea' } & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'name'>
type SelectProps = BaseProps & { kind: 'select'; children: ReactNode } & Omit<SelectHTMLAttributes<HTMLSelectElement>, 'name'>

export const controlClasses = (hasError: boolean) =>
  cn(
    'block min-h-12 w-full border-0 border-b bg-transparent px-0 py-3 text-base text-charcoal transition-colors placeholder:text-stone-deep/70',
    'focus:border-champagne-deep focus:outline-none focus:ring-0 focus-visible:outline-none',
    hasError ? 'border-error' : 'border-charcoal/30 hover:border-charcoal/60',
  )

/** A labelled form control with accessible hint and error messages (linked via aria-describedby). */
export function FormField(props: InputProps | TextareaProps | SelectProps) {
  const id = `field-${props.name}`
  const errorId = props.error ? `${id}-error` : undefined
  const hintId = props.hint ? `${id}-hint` : undefined
  const a11y = {
    id,
    'aria-invalid': props.error ? true : undefined,
    'aria-describedby': [errorId, hintId].filter(Boolean).join(' ') || undefined,
    className: controlClasses(Boolean(props.error)),
  }

  let control: ReactNode
  if (props.kind === 'textarea') {
    const { label: _l, error: _e, hint: _h, kind: _k, requiredLabel: _r, ...rest } = props
    control = <textarea {...rest} {...a11y} />
  } else if (props.kind === 'select') {
    const { label: _l, error: _e, hint: _h, kind: _k, requiredLabel: _r, children, ...rest } = props
    control = (
      <select {...rest} {...a11y}>
        {children}
      </select>
    )
  } else {
    const { label: _l, error: _e, hint: _h, kind: _k, requiredLabel: _r, ...rest } = props
    control = <input {...rest} {...a11y} />
  }

  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium uppercase tracking-wide-caps text-stone-deep">
        {props.label}
        {props.required ? (
          <span className="text-champagne-deep">
            <span aria-hidden="true"> *</span>
            {props.requiredLabel ? <span className="sr-only"> ({props.requiredLabel})</span> : null}
          </span>
        ) : null}
      </label>
      {control}
      {hintId ? (
        <p id={hintId} className="mt-2 text-sm text-stone-deep">
          {props.hint}
        </p>
      ) : null}
      {errorId ? (
        <p id={errorId} className="mt-2 text-sm text-error">
          {props.error}
        </p>
      ) : null}
    </div>
  )
}
