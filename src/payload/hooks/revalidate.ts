import { revalidatePath } from 'next/cache'
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from 'payload'

/**
 * Pages are statically generated and cached. Whenever public content changes,
 * the whole (small) site is revalidated so editors see their changes at once.
 * Outside a Next.js request (seed script, tests) there is nothing to revalidate.
 */
const revalidateSite = (context: Record<string, unknown> | undefined) => {
  if (context?.skipRevalidate) return
  try {
    revalidatePath('/', 'layout')
  } catch {
    // Not running inside Next.js (e.g. `payload run`): no cache to clear.
  }
}

export const revalidateAfterChange: CollectionAfterChangeHook = ({ doc, req }) => {
  revalidateSite(req.context)
  return doc
}

export const revalidateAfterDelete: CollectionAfterDeleteHook = ({ doc, req }) => {
  revalidateSite(req.context)
  return doc
}

export const revalidateGlobal: GlobalAfterChangeHook = ({ doc, req }) => {
  revalidateSite(req.context)
  return doc
}
