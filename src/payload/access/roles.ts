/**
 * Roles and pure helpers for role-based access control (RBAC).
 *
 * - superAdmin:         everything, including users and role assignment.
 * - admin:              all content, settings, reservations and messages; cannot manage users.
 * - editor:             website content only (pages, menu, gallery, testimonials, media).
 * - reservationManager: reservation requests only (plus read-only content in the admin).
 *
 * Every check here is enforced on the server by Payload access functions;
 * hiding something in the admin UI is never the only protection.
 */
export const ROLES = ['superAdmin', 'admin', 'editor', 'reservationManager'] as const

export type Role = (typeof ROLES)[number]

export const ROLE_LABELS: Record<Role, string> = {
  superAdmin: 'Super Admin',
  admin: 'Administrator',
  editor: 'Editor',
  reservationManager: 'Reservation Manager',
}

/** The minimal shape of an authenticated user that the access helpers rely on. */
export type AccessUser = { id: number | string; role?: Role | null } | null | undefined

export const isRole = (value: unknown): value is Role =>
  typeof value === 'string' && (ROLES as readonly string[]).includes(value)

export const hasRole = (user: AccessUser, ...roles: Role[]): boolean =>
  Boolean(user?.role && roles.includes(user.role))

export const isSuperAdmin = (user: AccessUser): boolean => hasRole(user, 'superAdmin')

/** Super admins and administrators. */
export const isAdminUser = (user: AccessUser): boolean => hasRole(user, 'superAdmin', 'admin')

/** People who may edit website content. */
export const canEditContent = (user: AccessUser): boolean =>
  hasRole(user, 'superAdmin', 'admin', 'editor')

/** People who may see and handle reservation requests. */
export const canManageReservations = (user: AccessUser): boolean =>
  hasRole(user, 'superAdmin', 'admin', 'reservationManager')

/** Any signed-in staff member with a valid role. */
export const isStaffUser = (user: AccessUser): boolean => Boolean(user && isRole(user.role))
