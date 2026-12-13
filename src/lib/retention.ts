import 'server-only'

import type { Payload } from 'payload'

/** Default retention for reservation requests and contact messages (to be confirmed by the restaurant). */
export const DEFAULT_RETENTION_MONTHS = 24
/** Anti-abuse counters are only useful for a short time. */
export const RATE_LIMIT_RETENTION_DAYS = 2

export const retentionCutoff = (now: Date, months: number): Date => {
  const cutoff = new Date(now)
  cutoff.setUTCMonth(cutoff.getUTCMonth() - months)
  return cutoff
}

/** Deletes personal data older than the retention period (GDPR storage limitation). */
export async function purgeExpiredData(payload: Payload, now = new Date()) {
  const months = Number(process.env.DATA_RETENTION_MONTHS) || DEFAULT_RETENTION_MONTHS
  const cutoff = retentionCutoff(now, months).toISOString()
  const rateCutoff = new Date(now.getTime() - RATE_LIMIT_RETENTION_DAYS * 86_400_000).toISOString()

  const [reservations, messages, limits] = await Promise.all([
    payload.delete({ collection: 'reservation-requests', where: { createdAt: { less_than: cutoff } }, overrideAccess: true }),
    payload.delete({ collection: 'contact-messages', where: { createdAt: { less_than: cutoff } }, overrideAccess: true }),
    payload.delete({ collection: 'rate-limits', where: { windowStart: { less_than: rateCutoff } }, overrideAccess: true }),
  ])
  return {
    reservationRequests: reservations.docs.length,
    contactMessages: messages.docs.length,
    rateLimits: limits.docs.length,
  }
}
