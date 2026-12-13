/**
 * Loads the verified DeRos content into an empty database:
 *   pnpm seed            (does nothing if content already exists)
 *   pnpm seed --force    (only on a throwaway database)
 * Then creates the first Super Admin from SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD if there are no users.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import { ensureSuperAdmin, seed, seedAssetsAvailable } from './index'

const payload = await getPayload({ config })

try {
  if (!seedAssetsAvailable()) throw new Error('seed-assets/photos not found: run from the project root.')
  const result = await seed(payload, { force: process.argv.includes('--force') })
  console.log(result === 'seeded' ? 'Seed complete.' : 'Seed skipped (content already present).')
  const admin = await ensureSuperAdmin(payload)
  if (admin === 'not-configured') console.log('No SEED_ADMIN_EMAIL/SEED_ADMIN_PASSWORD set: no admin account created.')
  process.exit(0)
} catch (error) {
  console.error('Seed failed:', error)
  process.exit(1)
}
