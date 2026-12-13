import 'server-only'

import { createHash } from 'crypto'
import type { Payload } from 'payload'

/** One-way hash so no raw IP address or email is ever stored. */
export const hashKey = (...parts: string[]): string =>
  createHash('sha256')
    .update([process.env.PAYLOAD_SECRET ?? '', ...parts].join('|'))
    .digest('hex')

type Options = { action: string; identifier: string; limit: number; windowSeconds: number; now?: Date }

/**
 * Fixed-window rate limiter backed by Postgres (works on serverless, no extra service).
 * Returns true when the action is allowed, false when the limit is reached.
 */
export async function rateLimit(payload: Payload, { action, identifier, limit, windowSeconds, now = new Date() }: Options): Promise<boolean> {
  const key = hashKey(action, identifier)
  const windowStartCutoff = now.getTime() - windowSeconds * 1000

  const { docs } = await payload.find({
    collection: 'rate-limits',
    where: { key: { equals: key } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const existing = docs[0]

  if (!existing) {
    try {
      await payload.create({
        collection: 'rate-limits',
        data: { key, count: 1, windowStart: now.toISOString() },
        overrideAccess: true,
      })
      return true
    } catch {
      // Another request created the row at the same moment: count this one against it.
      return rateLimit(payload, { action, identifier, limit, windowSeconds, now })
    }
  }

  if (new Date(existing.windowStart).getTime() <= windowStartCutoff) {
    await payload.update({
      collection: 'rate-limits',
      id: existing.id,
      data: { count: 1, windowStart: now.toISOString() },
      overrideAccess: true,
    })
    return true
  }

  if (existing.count >= limit) return false

  await payload.update({
    collection: 'rate-limits',
    id: existing.id,
    data: { count: existing.count + 1 },
    overrideAccess: true,
  })
  return true
}

/** The visitor's IP address as reported by the hosting proxy (Vercel sets x-forwarded-for). */
export const clientIp = (headers: Headers): string =>
  headers.get('x-forwarded-for')?.split(',')[0]?.trim() || headers.get('x-real-ip') || 'unknown'
