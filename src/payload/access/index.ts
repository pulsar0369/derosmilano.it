import type { Access, FieldAccess, Where } from 'payload'

import {
  canEditContent,
  canManageReservations,
  isAdminUser,
  isStaffUser,
  isSuperAdmin,
  type AccessUser,
} from './roles'

const userOf = (req: { user?: unknown }): AccessUser => req.user as AccessUser

/** Anyone, including anonymous visitors. */
export const anyone: Access = () => true

/** Nobody through the API. Server code may still write with `overrideAccess: true` after validating input. */
export const nobody: Access = () => false

export const superAdminOnly: Access = ({ req }) => isSuperAdmin(userOf(req))
export const adminOnly: Access = ({ req }) => isAdminUser(userOf(req))
export const contentEditors: Access = ({ req }) => canEditContent(userOf(req))
export const reservationStaff: Access = ({ req }) => canManageReservations(userOf(req))
export const staffOnly: Access = ({ req }) => isStaffUser(userOf(req))

export const superAdminFieldLevel: FieldAccess = ({ req }) => isSuperAdmin(userOf(req))
export const adminFieldLevel: FieldAccess = ({ req }) => isAdminUser(userOf(req))
export const staffFieldLevel: FieldAccess = ({ req }) => isStaffUser(userOf(req))

/** Admins see every user; anyone else signed in sees only their own record. */
export const adminOrSelf: Access = ({ req }) => {
  const user = userOf(req)
  if (isAdminUser(user)) return true
  if (user) return { id: { equals: user.id } } satisfies Where
  return false
}

/** Super admins update anyone; others only themselves (the role field has its own stricter rule). */
export const superAdminOrSelf: Access = ({ req }) => {
  const user = userOf(req)
  if (isSuperAdmin(user)) return true
  if (user) return { id: { equals: user.id } } satisfies Where
  return false
}

/** Staff read drafts; the public reads only published documents. */
export const publishedOrStaff: Access = ({ req }) => {
  if (isStaffUser(userOf(req))) return true
  return { _status: { equals: 'published' } } satisfies Where
}

/** Menu items are public only when published, confirmed by the restaurant and currently available. */
export const publicMenuItems: Access = ({ req }) => {
  if (isStaffUser(userOf(req))) return true
  const where: Where = {
    and: [{ _status: { equals: 'published' } }, { verified: { equals: true } }, { available: { equals: true } }],
  }
  return where
}

/** Testimonials are public only when approved AND the guest gave permission to publish. */
export const publicTestimonials: Access = ({ req }) => {
  if (isStaffUser(userOf(req))) return true
  const where: Where = { and: [{ approved: { equals: true } }, { permissionConfirmed: { equals: true } }] }
  return where
}
