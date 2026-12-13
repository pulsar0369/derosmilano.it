/**
 * The public URL of the site, without a trailing slash.
 * Uses NEXT_PUBLIC_SERVER_URL if set; on Vercel it falls back to the
 * project's production domain, which Vercel provides automatically.
 */
export const getServerURL = (): string => {
  const explicit = process.env.NEXT_PUBLIC_SERVER_URL
  if (explicit) return explicit.replace(/\/+$/, '')

  const vercelProduction = process.env.VERCEL_PROJECT_PRODUCTION_URL
  if (vercelProduction) return `https://${vercelProduction}`

  return ''
}
