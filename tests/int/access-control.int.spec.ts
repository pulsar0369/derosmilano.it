/**
 * Integration tests against a real PostgreSQL test database (TEST_DATABASE_URL):
 * they prove that role-based access control holds through Payload's API, not
 * only in the helper functions, and that the public never sees private data.
 */
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import config from '@/payload.config'
import type { MenuCategory, User } from '@/payload-types'

let payload: Payload
const run = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
const email = (name: string) => `${name}-${run}@test.example`
const password = 'correct-horse-battery-staple'

let superAdmin: User
let admin: User
let editor: User
let manager: User
let category: MenuCategory

/** The Local API needs the user object, tagged with its auth collection. */
const as = (user: User) => ({
  user: { ...user, collection: 'users' as const },
  overrideAccess: false,
})
const asPublic = { overrideAccess: false } as const
const ctx = { context: { skipRevalidate: true } }

const reservationData = {
  status: 'requested' as const,
  date: '2030-01-10',
  time: '20:00',
  guests: 2,
  name: 'Guest Test',
  email: 'guest@test.example',
  phone: '+39 333 1234567',
  consentAt: new Date().toISOString(),
}

beforeAll(async () => {
  payload = await getPayload({ config })
  // Dedicated test database: start from a clean slate for the collections under test.
  // Users go through the database adapter directly: the "last Super Admin" safeguard rightly blocks the API.
  await payload.db.deleteMany({ collection: 'users', where: { id: { exists: true } } })
  for (const collection of [
    'reservation-requests',
    'contact-messages',
    'menu-items',
    'menu-categories',
    'testimonials',
    'pages',
  ] as const) {
    await payload.delete({
      collection,
      where: { id: { exists: true } },
      overrideAccess: true,
      ...ctx,
    })
  }

  // The first account always becomes the Super Admin, whatever role is requested.
  superAdmin = await payload.create({
    collection: 'users',
    data: { email: email('super'), password, name: 'Super', role: 'editor' },
    ...ctx,
  })
  admin = await payload.create({
    collection: 'users',
    data: { email: email('admin'), password, name: 'Admin', role: 'admin' },
    ...ctx,
  })
  editor = await payload.create({
    collection: 'users',
    data: { email: email('editor'), password, name: 'Editor', role: 'editor' },
    ...ctx,
  })
  manager = await payload.create({
    collection: 'users',
    data: { email: email('manager'), password, name: 'Manager', role: 'reservationManager' },
    ...ctx,
  })
  category = await payload.create({
    collection: 'menu-categories',
    data: { name: `Cat ${run}`, slug: `cat-${run}`, kind: 'food', order: 0 },
    ...ctx,
  })
})

afterAll(async () => {
  await payload.delete({
    collection: 'menu-items',
    where: { category: { equals: category.id } },
    overrideAccess: true,
    ...ctx,
  })
  await payload.delete({
    collection: 'menu-categories',
    where: { id: { equals: category.id } },
    overrideAccess: true,
    ...ctx,
  })
})

describe('users and roles', () => {
  it('makes the very first account a Super Admin', () => {
    expect(superAdmin.role).toBe('superAdmin')
    expect(editor.role).toBe('editor')
  })

  it('prevents anyone but a Super Admin from changing roles', async () => {
    const updated = await payload.update({
      collection: 'users',
      id: editor.id,
      data: { role: 'superAdmin' },
      ...as(editor),
    })
    expect(updated.role).toBe('editor')
    await expect(
      payload.update({ collection: 'users', id: editor.id, data: { role: 'admin' }, ...as(admin) }),
    ).rejects.toThrow()
    const promoted = await payload.update({
      collection: 'users',
      id: manager.id,
      data: { role: 'reservationManager' },
      ...as(superAdmin),
    })
    expect(promoted.role).toBe('reservationManager')
  })

  it('lets only Super Admins create users, and staff see only themselves', async () => {
    await expect(
      payload.create({
        collection: 'users',
        data: { email: email('x'), password, name: 'X', role: 'editor' },
        ...as(admin),
      }),
    ).rejects.toThrow()
    const ownView = await payload.find({ collection: 'users', ...as(editor) })
    expect(ownView.docs.map((u) => u.id)).toEqual([editor.id])
    await expect(payload.find({ collection: 'users', ...asPublic })).rejects.toThrow()
  })

  it('never removes the last Super Admin', async () => {
    const error = await payload
      .update({
        collection: 'users',
        id: superAdmin.id,
        data: { role: 'editor' },
        ...as(superAdmin),
      })
      .catch((e: { data?: { errors?: { message: string }[] } }) => e)
    expect(
      (error as { data?: { errors?: { message: string }[] } }).data?.errors?.[0]?.message,
    ).toMatch(/Super Admin/)
    await expect(
      payload.delete({ collection: 'users', id: superAdmin.id, ...as(superAdmin) }),
    ).rejects.toThrow()
  })
})

describe('reservation requests and contact messages', () => {
  it('cannot be created, read or listed by the public through the API', async () => {
    await expect(
      payload.create({ collection: 'reservation-requests', data: reservationData, ...asPublic }),
    ).rejects.toThrow()
    await expect(
      payload.find({ collection: 'reservation-requests', ...asPublic }),
    ).rejects.toThrow()
    await expect(payload.find({ collection: 'contact-messages', ...asPublic })).rejects.toThrow()
    await expect(payload.find({ collection: 'rate-limits', ...asPublic })).rejects.toThrow()
  })

  it('are handled by the right roles only', async () => {
    const request = await payload.create({
      collection: 'reservation-requests',
      data: reservationData,
      overrideAccess: true,
    })
    expect(request.status).toBe('requested')

    const confirmed = await payload.update({
      collection: 'reservation-requests',
      id: request.id,
      data: { status: 'confirmed' },
      ...as(manager),
    })
    expect(confirmed.status).toBe('confirmed')
    await expect(
      payload.find({ collection: 'reservation-requests', ...as(editor) }),
    ).rejects.toThrow()
    await expect(
      payload.delete({ collection: 'reservation-requests', id: request.id, ...as(manager) }),
    ).rejects.toThrow()
    await expect(payload.find({ collection: 'contact-messages', ...as(manager) })).rejects.toThrow()
    await payload.delete({ collection: 'reservation-requests', id: request.id, ...as(admin) })
  })

  it('cannot be created by staff through the API either (only the validated server action writes)', async () => {
    await expect(
      payload.create({
        collection: 'reservation-requests',
        data: reservationData,
        ...as(superAdmin),
      }),
    ).rejects.toThrow()
  })
})

describe('menu items', () => {
  const item = (name: string, extra: Record<string, unknown>) =>
    payload.create({
      collection: 'menu-items',
      data: { name: `${name} ${run}`, category: category.id, ...extra },
      ...ctx,
    })

  it('are public only when published, confirmed and available', async () => {
    await item('Visible', { verified: true, available: true, _status: 'published' })
    await item('Unverified', { verified: false, available: true, _status: 'published' })
    await item('Unavailable', { verified: true, available: false, _status: 'published' })
    await item('Draft', { verified: true, available: true, _status: 'draft' })

    const publicView = await payload.find({
      collection: 'menu-items',
      where: { category: { equals: category.id } },
      ...asPublic,
    })
    expect(publicView.docs.map((d) => d.name)).toEqual([`Visible ${run}`])

    const staffView = await payload.find({
      collection: 'menu-items',
      where: { category: { equals: category.id } },
      draft: true,
      ...as(editor),
    })
    expect(staffView.totalDocs).toBe(4)
  })

  it('can be edited by editors but not by reservation managers', async () => {
    const doc = await item('Editable', { verified: true, _status: 'published' })
    await expect(
      payload.update({ collection: 'menu-items', id: doc.id, data: { price: 10 }, ...as(manager) }),
    ).rejects.toThrow()
    const updated = await payload.update({
      collection: 'menu-items',
      id: doc.id,
      data: { price: 30 },
      ...as(editor),
      ...ctx,
    })
    expect(updated.price).toBe(30)
  })
})

describe('testimonials', () => {
  it('cannot be approved without the guest’s permission', async () => {
    await expect(
      payload.create({
        collection: 'testimonials',
        data: { quote: 'Great', author: 'A', approved: true, permissionConfirmed: false },
        ...as(editor),
        ...ctx,
      }),
    ).rejects.toThrow()
  })

  it('are public only when approved with permission', async () => {
    await payload.create({
      collection: 'testimonials',
      data: { quote: 'Pending', author: 'P', approved: false, permissionConfirmed: true },
      ...ctx,
    })
    await payload.create({
      collection: 'testimonials',
      data: { quote: 'Approved', author: 'Q', approved: true, permissionConfirmed: true },
      ...ctx,
    })
    const publicView = await payload.find({ collection: 'testimonials', ...asPublic })
    expect(publicView.docs.map((d) => d.quote)).toEqual(['Approved'])
    expect(publicView.docs[0]).not.toHaveProperty('permissionNote')
  })
})

describe('pages and settings', () => {
  it('hides draft pages from the public', async () => {
    await payload.create({
      collection: 'pages',
      data: { key: 'privacy', title: 'Draft privacy', _status: 'draft' },
      ...ctx,
    })
    const publicView = await payload.find({
      collection: 'pages',
      where: { key: { equals: 'privacy' } },
      ...asPublic,
    })
    expect(publicView.totalDocs).toBe(0)
  })

  it('never exposes staff notification emails publicly', async () => {
    await payload.updateGlobal({
      slug: 'reservation-settings',
      data: { notifyEmails: [{ email: 'staff@test.example' }] },
      ...ctx,
    })
    const publicView = await payload.findGlobal({ slug: 'reservation-settings', ...asPublic })
    expect(publicView.notifyEmails ?? []).toEqual([])
    expect(JSON.stringify(publicView)).not.toContain('staff@test.example')
    const adminView = await payload.findGlobal({ slug: 'reservation-settings', ...as(admin) })
    expect(adminView.notifyEmails?.[0]?.email).toBe('staff@test.example')
  })

  it('accepts a WhatsApp number only with its country code', async () => {
    await expect(
      payload.updateGlobal({
        slug: 'restaurant-info',
        data: { whatsapp: '333 123 4567' },
        ...as(admin),
      }),
    ).rejects.toThrow()
    const saved = await payload.updateGlobal({
      slug: 'restaurant-info',
      data: { whatsapp: '+39 333 123 4567' },
      ...as(admin),
    })
    expect(saved.whatsapp).toBe('+39 333 123 4567')
    await payload.updateGlobal({ slug: 'restaurant-info', data: { whatsapp: '' }, ...as(admin) })
  })

  it('lets only administrators change restaurant facts', async () => {
    await expect(
      payload.updateGlobal({
        slug: 'restaurant-info',
        data: { phone: '+39 000 000000' },
        ...as(editor),
      }),
    ).rejects.toThrow()
    await expect(
      payload.updateGlobal({ slug: 'opening-hours', data: { confirmed: true }, ...as(manager) }),
    ).rejects.toThrow()
  })
})

describe('documents (PDF)', () => {
  it('cannot be uploaded by the public or by reservation managers', async () => {
    const data = { title: 'Menu' }
    await expect(payload.create({ collection: 'documents', data, ...asPublic })).rejects.toThrow()
    await expect(
      payload.create({ collection: 'documents', data, ...as(manager) }),
    ).rejects.toThrow()
  })
})
