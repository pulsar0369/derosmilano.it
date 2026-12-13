import { postgresAdapter } from '@payloadcms/db-postgres'
import { resendAdapter } from '@payloadcms/email-resend'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { getServerURL } from './lib/serverURL'
import { migrations } from './migrations'
import { ContactMessages } from './payload/collections/ContactMessages'
import { Documents } from './payload/collections/Documents'
import { GalleryImages } from './payload/collections/GalleryImages'
import { Media } from './payload/collections/Media'
import { MenuCategories } from './payload/collections/MenuCategories'
import { MenuItems } from './payload/collections/MenuItems'
import { Pages } from './payload/collections/Pages'
import { RateLimits } from './payload/collections/RateLimits'
import { ReservationRequests } from './payload/collections/ReservationRequests'
import { Testimonials } from './payload/collections/Testimonials'
import { Users } from './payload/collections/Users'
import { HomePage } from './payload/globals/HomePage'
import { OpeningHours } from './payload/globals/OpeningHours'
import { ReservationSettings } from './payload/globals/ReservationSettings'
import { RestaurantInfo } from './payload/globals/RestaurantInfo'
import { SeoDefaults } from './payload/globals/SeoDefaults'
import { SocialLinks } from './payload/globals/SocialLinks'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const requireEnv = (name: string): string => {
  const value = process.env[name]
  if (!value) {
    throw new Error(`Missing required environment variable ${name}. Copy .env.example to .env and fill it in.`)
  }
  return value
}

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: { titleSuffix: ' · DeRos Admin' },
  },
  serverURL: getServerURL(),
  // Origins allowed to use the login cookie (CSRF protection), incl. the current Vercel deployment URL.
  csrf: [getServerURL(), process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : ''].filter(Boolean),
  collections: [
    Pages,
    MenuCategories,
    MenuItems,
    GalleryImages,
    Testimonials,
    Media,
    Documents,
    ReservationRequests,
    ContactMessages,
    Users,
    RateLimits,
  ],
  globals: [HomePage, RestaurantInfo, OpeningHours, ReservationSettings, SocialLinks, SeoDefaults],
  localization: {
    locales: [
      { code: 'it', label: 'Italiano' },
      { code: 'en', label: 'English' },
    ],
    defaultLocale: 'it',
    // Missing English text falls back to Italian rather than showing nothing.
    fallback: true,
  },
  editor: lexicalEditor(),
  secret: requireEnv('PAYLOAD_SECRET'),
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: requireEnv('DATABASE_URL') },
    migrationDir: path.resolve(dirname, 'migrations'),
    // In production the schema is created by committed migrations, never pushed automatically.
    // On Vercel (builds included, where the seed script runs) schema push is always off.
    // DB_PUSH=false turns it off elsewhere too (CI), so only the migrations shape the schema.
    push: process.env.DB_PUSH ? process.env.DB_PUSH === 'true' : !process.env.VERCEL && process.env.NODE_ENV !== 'production',
    prodMigrations: migrations,
  }),
  // Notifications are sent through Resend when RESEND_API_KEY is set; otherwise
  // Payload only logs them (useful locally, never silently "sent").
  email: process.env.RESEND_API_KEY
    ? resendAdapter({
        apiKey: process.env.RESEND_API_KEY,
        defaultFromAddress: process.env.EMAIL_FROM || 'onboarding@resend.dev',
        defaultFromName: 'DeRos Milano',
      })
    : undefined,
  upload: { limits: { fileSize: 10_000_000 } },
  graphQL: { disablePlaygroundInProduction: true },
  sharp,
  plugins: [
    // On Vercel, uploads go to Vercel Blob (the server's disk is not permanent).
    vercelBlobStorage({
      enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      token: process.env.BLOB_READ_WRITE_TOKEN,
      collections: { media: true, documents: true },
      alwaysInsertFields: true,
      clientUploads: true,
    }),
  ],
})
