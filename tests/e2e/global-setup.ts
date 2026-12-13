import 'dotenv/config'

import { getPayload } from 'payload'

import config from '../../src/payload.config.js'

/**
 * Clears the form rate-limit counters before a local run, so repeated runs are
 * not blocked by the anti-abuse limits. Skipped when testing a deployed site.
 */
export default async function globalSetup() {
  if (process.env.E2E_BASE_URL) return
  const payload = await getPayload({ config })
  await payload.delete({
    collection: 'rate-limits',
    where: { id: { exists: true } },
    overrideAccess: true,
  })
}
