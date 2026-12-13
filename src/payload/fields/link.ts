import type { TextField } from 'payload'

import { isHttpsUrl, isSafeHref } from '@/lib/validation'

/** A link field that only accepts safe targets (site paths, https URLs, mailto:, tel:). */
export const hrefField = (name = 'href', required = false, label = 'Link'): TextField => ({
  name,
  label,
  type: 'text',
  required,
  admin: { description: 'A site path like /menu, a full https:// URL, or a mailto:/tel: link.' },
  validate: (value: string | null | undefined) => {
    if (!value) return required ? 'A link is required.' : true
    return isSafeHref(value) || 'Enter a path starting with "/", an https:// URL, or mailto:/tel:.'
  },
})

/** An external https:// URL (booking provider, social profile, maps link). */
export const httpsUrlField = (name: string, label: string, required = false): TextField => ({
  name,
  label,
  type: 'text',
  required,
  validate: (value: string | null | undefined) => {
    if (!value) return required ? 'A URL is required.' : true
    return isHttpsUrl(value) || 'Enter a full URL starting with https://'
  },
})
