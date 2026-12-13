import type { GlobalConfig } from 'payload'

import { adminOnly, anyone } from '../access'
import { httpsUrlField } from '../fields/link'
import { revalidateGlobal } from '../hooks/revalidate'
import { SOCIAL_PLATFORMS } from '@/lib/social'

export const SocialLinks: GlobalConfig = {
  slug: 'social-links',
  label: 'Social links',
  admin: { group: 'Settings' },
  access: { read: anyone, update: adminOnly },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    {
      name: 'links',
      type: 'array',
      maxRows: 10,
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'platform',
              type: 'select',
              required: true,
              options: SOCIAL_PLATFORMS.map((value) => ({ label: value, value })),
            },
            httpsUrlField('url', 'Profile URL', true),
          ],
        },
      ],
    },
  ],
}
