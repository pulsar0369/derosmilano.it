import { APIError, ValidationError, type CollectionConfig, type PayloadRequest } from 'payload'

import { adminOrSelf, superAdminFieldLevel, superAdminOnly, superAdminOrSelf } from '../access'
import { isStaffUser, ROLE_LABELS, ROLES, type AccessUser } from '../access/roles'

const LAST_SUPER_ADMIN = 'There must always be at least one Super Admin.'

const countSuperAdmins = async (req: PayloadRequest) =>
  (
    await req.payload.count({
      collection: 'users',
      where: { role: { equals: 'superAdmin' } },
      overrideAccess: true,
      req,
    })
  ).totalDocs

/** Staff accounts for the admin panel. There are no public accounts. */
export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['name', 'email', 'role'],
    group: 'Accounts',
  },
  auth: {
    tokenExpiration: 60 * 60 * 4, // 4 hours
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000, // 15 minutes
    cookies: {
      sameSite: 'Lax',
      secure: process.env.NODE_ENV === 'production',
    },
  },
  access: {
    admin: ({ req }) => isStaffUser(req.user as AccessUser),
    create: superAdminOnly,
    read: adminOrSelf,
    update: superAdminOrSelf,
    delete: superAdminOnly,
  },
  hooks: {
    beforeValidate: [
      async ({ data, operation, req }) => {
        // The very first account created on a fresh install becomes the Super Admin.
        if (data && operation === 'create') {
          const { totalDocs } = await req.payload.count({ collection: 'users', overrideAccess: true, req })
          if (totalDocs === 0) data.role = 'superAdmin'
        }
        return data
      },
    ],
    beforeChange: [
      async ({ data, operation, originalDoc, req }) => {
        // Never demote the last Super Admin (that would lock everyone out of user management).
        if (
          operation === 'update' &&
          originalDoc?.role === 'superAdmin' &&
          data.role &&
          data.role !== 'superAdmin' &&
          (await countSuperAdmins(req)) <= 1
        ) {
          throw new ValidationError({ collection: 'users', errors: [{ path: 'role', message: LAST_SUPER_ADMIN }], req })
        }
        return data
      },
    ],
    beforeDelete: [
      async ({ id, req }) => {
        const doc = await req.payload.findByID({ collection: 'users', id, overrideAccess: true, req })
        if (doc?.role === 'superAdmin' && (await countSuperAdmins(req)) <= 1) {
          throw new APIError(LAST_SUPER_ADMIN, 400, undefined, true)
        }
      },
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      maxLength: 100,
    },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      options: ROLES.map((role) => ({ label: ROLE_LABELS[role], value: role })),
      // Only Super Admins assign roles: nobody can raise their own privileges.
      access: {
        create: superAdminFieldLevel,
        update: superAdminFieldLevel,
      },
      admin: {
        position: 'sidebar',
        // Hidden on the "create first user" screen: that account always becomes the Super Admin.
        condition: (_data, _siblingData, { user }) => Boolean(user),
        description:
          'Super Admin: everything incl. users · Administrator: all content, settings, reservations · Editor: website content · Reservation Manager: reservation requests.',
      },
    },
  ],
}
