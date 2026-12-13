// Link-safety helpers. Kept free of heavy dependencies because client components use them.

/**
 * Allows only safe link targets: site-relative paths ("/menu", "#section"),
 * http(s) URLs and mailto:/tel: links. Blocks `javascript:`, `data:` and
 * protocol-relative ("//evil.com") URLs that could be used for XSS or phishing.
 */
export const isSafeHref = (value: unknown): boolean => {
  if (typeof value !== 'string') return false
  const href = value.trim()
  if (href.length === 0 || href.length > 2048) return false
  if (href.startsWith('#')) return true
  if (href.startsWith('/')) return !href.startsWith('//') && !href.startsWith('/\\')
  return /^(https?:\/\/[^\s]+|mailto:[^\s]+|tel:[+\d][\d\s()-]*)$/i.test(href)
}

/** Only absolute https:// URLs (for external providers and social profiles). */
export const isHttpsUrl = (value: unknown): boolean =>
  typeof value === 'string' &&
  value.length <= 2048 &&
  /^https:\/\/[^\s/$.?#][^\s]*$/i.test(value.trim())
