import type { CheckboxField, TextareaField } from 'payload'

/**
 * Marks content that still needs confirmation from the restaurant
 * (e.g. draft translations or unverified facts). Shown in the admin list
 * so editors can find everything that is pending.
 */
export const needsReviewField = (description?: string): CheckboxField => ({
  name: 'needsReview',
  label: 'Needs confirmation by the restaurant',
  type: 'checkbox',
  defaultValue: true,
  admin: {
    position: 'sidebar',
    description:
      description ??
      'Ticked = this content is a draft or is not yet confirmed by the restaurant. Untick once approved.',
  },
})

/** Internal note on where content came from (never shown on the website). */
export const sourceNoteField: TextareaField = {
  name: 'sourceNote',
  label: 'Source / internal note',
  type: 'textarea',
  maxLength: 1000,
  access: {
    read: ({ req }) => Boolean(req.user),
  },
  admin: {
    position: 'sidebar',
    description: 'Where this content came from. Visible to staff only.',
  },
}
