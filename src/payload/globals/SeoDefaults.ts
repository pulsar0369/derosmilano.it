import type { GlobalConfig } from 'payload'

import { anyone, contentEditors } from '../access'
import { revalidateGlobal } from '../hooks/revalidate'

export const SeoDefaults: GlobalConfig = {
  slug: 'seo-defaults',
  label: 'SEO defaults',
  admin: {
    group: 'Settings',
    description: 'Whether search engines may index the site is controlled by the SITE_INDEXABLE environment variable, not here.',
  },
  access: { read: anyone, update: contentEditors },
  hooks: { afterChange: [revalidateGlobal] },
  fields: [
    { name: 'siteName', type: 'text', required: true, defaultValue: 'DeRos Milano', maxLength: 60 },
    {
      name: 'defaultDescription',
      type: 'textarea',
      localized: true,
      maxLength: 170,
      admin: { description: 'Used when a page has no description of its own.' },
    },
    { name: 'ogImage', label: 'Default social-sharing image', type: 'upload', relationTo: 'media' },
  ],
}
