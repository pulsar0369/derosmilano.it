// WhatsApp click-to-chat helpers. No dependencies: used by server and client code.

/**
 * Digits of a WhatsApp number written in international format ("+39 333 123 4567"),
 * or null when the value is empty or not a plausible international number.
 * The leading "+" is required so a number is never guessed without its country code.
 */
export const whatsappDigits = (value: string | null | undefined): string | null => {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  if (!/^\+[\d\s().-]+$/.test(trimmed)) return null
  const digits = trimmed.replace(/\D/g, '')
  // E.164: at most 15 digits; 8 is the shortest realistic number with country code.
  return digits.length >= 8 && digits.length <= 15 ? digits : null
}

/** https://wa.me link that opens a chat with the number, optionally with a pre-filled message. */
export const whatsappHref = (
  number: string | null | undefined,
  message?: string | null,
): string | null => {
  const digits = whatsappDigits(number)
  if (!digits) return null
  const text = message?.trim()
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ''}`
}
