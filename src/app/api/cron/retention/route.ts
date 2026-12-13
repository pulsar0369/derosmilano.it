import { timingSafeEqual } from 'crypto'

import { getPayloadClient } from '@/lib/payload'
import { purgeExpiredData } from '@/lib/retention'

export const dynamic = 'force-dynamic'

const authorized = (header: string | null): boolean => {
  const secret = process.env.CRON_SECRET
  if (!secret || !header) return false
  const expected = Buffer.from(`Bearer ${secret}`)
  const given = Buffer.from(header)
  return expected.length === given.length && timingSafeEqual(expected, given)
}

/** Daily clean-up, called by Vercel Cron with `Authorization: Bearer $CRON_SECRET`. */
export async function GET(request: Request) {
  if (!authorized(request.headers.get('authorization'))) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const payload = await getPayloadClient()
  const deleted = await purgeExpiredData(payload)
  payload.logger.info({ msg: 'Retention clean-up done', deleted })
  return Response.json({ ok: true, deleted })
}
