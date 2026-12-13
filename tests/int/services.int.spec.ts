import { getPayload, type Payload } from 'payload'
import { beforeAll, describe, expect, it } from 'vitest'

import config from '@/payload.config'
import { rateLimit } from '@/lib/rateLimit'
import { purgeExpiredData } from '@/lib/retention'

let payload: Payload
const run = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

beforeAll(async () => {
  payload = await getPayload({ config })
})

describe('rate limiting', () => {
  it('allows up to the limit per window, then blocks, then resets', async () => {
    const opts = { action: `test-${run}`, identifier: '203.0.113.7', limit: 2, windowSeconds: 60 }
    const t0 = new Date('2030-01-01T10:00:00Z')
    expect(await rateLimit(payload, { ...opts, now: t0 })).toBe(true)
    expect(await rateLimit(payload, { ...opts, now: t0 })).toBe(true)
    expect(await rateLimit(payload, { ...opts, now: t0 })).toBe(false)
    expect(await rateLimit(payload, { ...opts, identifier: '203.0.113.8', now: t0 })).toBe(true)
    expect(await rateLimit(payload, { ...opts, now: new Date(t0.getTime() + 61_000) })).toBe(true)
  })

  it('stores only hashed keys, never the IP address', async () => {
    const rows = await payload.find({ collection: 'rate-limits', overrideAccess: true, limit: 100 })
    for (const row of rows.docs) {
      expect(row.key).toMatch(/^[a-f0-9]{64}$/)
      expect(row.key).not.toContain('203.0.113')
    }
  })
})

describe('data retention', () => {
  it('deletes reservation requests and messages older than the retention period', async () => {
    const request = await payload.create({
      collection: 'reservation-requests',
      overrideAccess: true,
      data: {
        status: 'requested',
        date: '2030-01-10',
        time: '20:00',
        guests: 2,
        name: 'Old',
        email: 'old@test.example',
        phone: '+39 333 1234567',
        consentAt: new Date().toISOString(),
      },
    })
    // Nothing is old enough today…
    await purgeExpiredData(payload, new Date())
    expect(
      (
        await payload.count({
          collection: 'reservation-requests',
          where: { id: { equals: request.id } },
          overrideAccess: true,
        })
      ).totalDocs,
    ).toBe(1)
    // …but 25 months from now it is.
    const future = new Date()
    future.setUTCMonth(future.getUTCMonth() + 25)
    const deleted = await purgeExpiredData(payload, future)
    expect(deleted.reservationRequests).toBeGreaterThanOrEqual(1)
    expect(
      (
        await payload.count({
          collection: 'reservation-requests',
          where: { id: { equals: request.id } },
          overrideAccess: true,
        })
      ).totalDocs,
    ).toBe(0)
  })
})
