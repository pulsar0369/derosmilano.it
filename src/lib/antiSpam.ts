/** Minimum time (ms) a person needs to fill in a form; faster submissions are treated as bots. */
export const MIN_FILL_MS = 2500

/**
 * Cheap bot checks: a hidden "website" field people never fill, and a minimum
 * time between the form appearing and being sent. Clock differences between the
 * visitor's device and the server only ever make the check more lenient.
 */
export const looksLikeBot = (fields: { website?: string; startedAt?: string }, now = Date.now()): boolean => {
  if (fields.website) return true
  const startedAt = Number(fields.startedAt)
  if (!Number.isFinite(startedAt) || startedAt <= 0) return true
  const elapsed = now - startedAt
  return elapsed >= 0 && elapsed < MIN_FILL_MS
}
