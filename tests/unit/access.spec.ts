import type { Where } from 'payload'
import { describe, expect, it } from 'vitest'

import {
  adminOnly,
  adminOrSelf,
  contentEditors,
  nobody,
  publicMenuItems,
  publicTestimonials,
  publishedOrStaff,
  reservationStaff,
  superAdminFieldLevel,
  superAdminOnly,
} from '@/payload/access'
import {
  canEditContent,
  canManageReservations,
  hasRole,
  isAdminUser,
  isRole,
  isStaffUser,
  isSuperAdmin,
  ROLES,
  type Role,
} from '@/payload/access/roles'

const user = (role: Role | null, id = 1) => ({ id, role })
// The access functions only read `req.user`; the rest of the request is irrelevant here.
const args = (u: unknown) => ({ req: { user: u } }) as never

describe('role helpers', () => {
  it('knows exactly the four roles', () => {
    expect(ROLES).toEqual(['superAdmin', 'admin', 'editor', 'reservationManager'])
    expect(isRole('admin')).toBe(true)
    expect(isRole('client')).toBe(false)
    expect(isRole(undefined)).toBe(false)
  })

  it('maps each role to its permissions', () => {
    const matrix = ROLES.map((r) => [
      r,
      isSuperAdmin(user(r)),
      isAdminUser(user(r)),
      canEditContent(user(r)),
      canManageReservations(user(r)),
    ])
    expect(matrix).toEqual([
      ['superAdmin', true, true, true, true],
      ['admin', false, true, true, true],
      ['editor', false, false, true, false],
      ['reservationManager', false, false, false, true],
    ])
  })

  it('gives nothing to anonymous visitors or users without a valid role', () => {
    for (const u of [null, undefined, user(null), { id: 1, role: 'client' as never }]) {
      expect(isStaffUser(u)).toBe(false)
      expect(isAdminUser(u)).toBe(false)
      expect(canEditContent(u)).toBe(false)
      expect(canManageReservations(u)).toBe(false)
      expect(hasRole(u, ...ROLES)).toBe(false)
    }
  })
})

describe('collection access functions', () => {
  it('keeps reservation requests away from the public and from editors', () => {
    expect(reservationStaff(args(null))).toBe(false)
    expect(reservationStaff(args(user('editor')))).toBe(false)
    expect(reservationStaff(args(user('reservationManager')))).toBe(true)
    expect(reservationStaff(args(user('admin')))).toBe(true)
  })

  it('lets only content roles edit content', () => {
    expect(contentEditors(args(null))).toBe(false)
    expect(contentEditors(args(user('reservationManager')))).toBe(false)
    expect(contentEditors(args(user('editor')))).toBe(true)
  })

  it('restricts user management and role changes to super admins', () => {
    expect(superAdminOnly(args(user('admin')))).toBe(false)
    expect(superAdminOnly(args(user('superAdmin')))).toBe(true)
    expect(superAdminFieldLevel(args(user('admin')))).toBe(false)
    expect(superAdminFieldLevel(args(user('superAdmin')))).toBe(true)
    expect(adminOnly(args(user('editor')))).toBe(false)
  })

  it('lets non-admins read only their own user record', () => {
    expect(adminOrSelf(args(user('editor', 7)))).toEqual({ id: { equals: 7 } })
    expect(adminOrSelf(args(user('admin')))).toBe(true)
    expect(adminOrSelf(args(null))).toBe(false)
  })

  it('never allows writes through the API where only the server may write', () => {
    expect(nobody(args(user('superAdmin')))).toBe(false)
  })

  it('shows the public only published, confirmed and available content', () => {
    expect(publishedOrStaff(args(null))).toEqual({ _status: { equals: 'published' } })
    const menu = publicMenuItems(args(null)) as Where
    expect(menu.and).toEqual([
      { _status: { equals: 'published' } },
      { verified: { equals: true } },
      { available: { equals: true } },
    ])
    const testimonials = publicTestimonials(args(null)) as Where
    expect(testimonials.and).toEqual([
      { approved: { equals: true } },
      { permissionConfirmed: { equals: true } },
    ])
    expect(publicMenuItems(args(user('editor')))).toBe(true)
  })
})
