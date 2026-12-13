/** The result a form's server action sends back to the browser. Messages are translation keys (messages/*.json → errors). */
export type FormState = {
  status: 'idle' | 'success' | 'error'
  message?: string
  fieldErrors?: Record<string, string>
  /** Submitted values, so the form keeps what the visitor typed after an error. */
  values?: Record<string, string>
}

export const initialFormState: FormState = { status: 'idle' }
