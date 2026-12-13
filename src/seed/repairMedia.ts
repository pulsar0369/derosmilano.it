import fs from 'fs'
import path from 'path'
import type { Payload } from 'payload'

import { BlobNotFoundError, head, put } from '@vercel/blob'

const ASSETS = path.resolve(process.cwd(), 'seed-assets')

/** Local copy of a seeded media file, if this file came from `seed-assets`. */
const seedFileFor = (filename: string): string | null => {
  for (const candidate of [path.join(ASSETS, 'photos', filename), path.join(ASSETS, filename)]) {
    if (fs.existsSync(candidate)) return candidate
  }
  return null
}

/**
 * One-off repair for Vercel Blob: re-uploads seeded photos whose media record exists
 * but whose file is missing from the store. Only files that are byte-for-byte the
 * same size as the record are restored; anything uploaded by staff is never touched.
 * Run with SEED_REPAIR_MEDIA=true (see run.ts).
 */
export async function restoreMissingSeedMedia(payload: Payload, token: string) {
  const media = await payload.find({
    collection: 'media',
    depth: 0,
    limit: 500,
    pagination: false,
    overrideAccess: true,
  })
  let restored = 0
  for (const doc of media.docs) {
    if (!doc.filename) continue
    const local = seedFileFor(doc.filename)
    if (!local || fs.statSync(local).size !== doc.filesize) continue
    const pathname = [doc.prefix, doc.filename].filter(Boolean).join('/')
    try {
      await head(pathname, { token })
    } catch (error) {
      if (!(error instanceof BlobNotFoundError)) throw error
      await put(pathname, fs.readFileSync(local), {
        access: 'public',
        addRandomSuffix: false,
        allowOverwrite: true,
        contentType: doc.mimeType ?? undefined,
        token,
      })
      restored += 1
    }
  }
  payload.logger.info(
    `[seed] Media check: ${media.docs.length} records, ${restored} missing files restored`,
  )
  return restored
}
