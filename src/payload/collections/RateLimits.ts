import type { CollectionConfig } from 'payload'

import { nobody } from '../access'

/**
 * Internal counters for form rate limiting. Keys are one-way hashes (no raw IP
 * addresses or emails are stored). Not readable through any API.
 */
export const RateLimits: CollectionConfig = {
  slug: 'rate-limits',
  admin: { hidden: true },
  access: {
    create: nobody,
    read: nobody,
    update: nobody,
    delete: nobody,
  },
  fields: [
    { name: 'key', type: 'text', required: true, unique: true, index: true },
    { name: 'count', type: 'number', required: true, defaultValue: 0 },
    { name: 'windowStart', type: 'date', required: true, index: true },
  ],
}
