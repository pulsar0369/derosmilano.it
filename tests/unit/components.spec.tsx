import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { Testimonials } from '@/components/home/Testimonials'
import { FormField } from '@/components/forms/FormField'
import type { Testimonial } from '@/payload-types'

describe('FormField', () => {
  it('links the label, hint and error to the control', () => {
    render(
      <FormField
        label="Email"
        name="email"
        required
        requiredLabel="obbligatorio"
        hint="Per la conferma"
        error="Inserisci un indirizzo email valido."
      />,
    )
    const input = screen.getByLabelText(/Email/)
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(input.getAttribute('aria-describedby')).toBe('field-email-error field-email-hint')
    expect(screen.getByText('Inserisci un indirizzo email valido.').id).toBe('field-email-error')
    expect(screen.getByText('(obbligatorio)', { exact: false })).toBeTruthy()
  })
})

describe('Testimonials', () => {
  it('renders nothing when there are no approved testimonials', () => {
    const { container } = render(
      <Testimonials section={{ heading: 'Dicono di noi' }} items={[]} locale="it" />,
    )
    expect(container.innerHTML).toBe('')
  })

  it('shows quotes with their author', () => {
    const item = {
      id: 1,
      quote: 'Ottimo',
      author: 'Anna',
      source: 'Email',
      updatedAt: '',
      createdAt: '',
    } as Testimonial
    render(<Testimonials section={{ heading: 'Dicono di noi' }} items={[item]} locale="it" />)
    expect(screen.getByRole('heading', { name: 'Dicono di noi' })).toBeTruthy()
    expect(screen.getByText('“Ottimo”')).toBeTruthy()
    expect(screen.getByText('Anna')).toBeTruthy()
  })
})
