import { describe, expect, it } from 'vitest'

import { buildRestaurantJsonLd, jsonLdString } from '@/lib/seo'

const info = {
  name: 'DeRos',
  description: 'Seafood restaurant',
  cuisine: 'Seafood',
  priceRange: '€€€' as const,
  phone: '+39 02 3651 7680',
  email: 'info@example.it',
  since: 2016,
  address: {
    street: 'Via Romagnosi, 4',
    postalCode: '20121',
    city: 'Milano',
    region: 'MI',
    country: 'IT',
  },
  geo: { latitude: 45.46, longitude: 9.19 },
}
const hours = {
  confirmed: false,
  days: [{ day: 'monday' as const, services: [{ opens: '12:00', closes: '15:00' }] }],
}

describe('Restaurant structured data', () => {
  it('leaves out every fact that is not confirmed', () => {
    const data = buildRestaurantJsonLd({
      info: { ...info, confirmed: {} },
      hours,
      reservations: { mode: 'external' },
      locale: 'it',
    })
    for (const key of [
      'address',
      'telephone',
      'email',
      'priceRange',
      'geo',
      'foundingDate',
      'openingHoursSpecification',
    ]) {
      expect(data).not.toHaveProperty(key)
    }
    expect(data.name).toBe('DeRos')
    expect(data['@type']).toContain('Restaurant')
  })

  it('includes confirmed facts', () => {
    const data = buildRestaurantJsonLd({
      info: {
        ...info,
        confirmed: {
          address: true,
          phone: true,
          email: true,
          priceRange: true,
          geo: true,
          since: true,
        },
      },
      hours: { ...hours, confirmed: true },
      reservations: { mode: 'external' },
      locale: 'en',
    })
    expect(data.address).toMatchObject({
      streetAddress: 'Via Romagnosi, 4',
      addressLocality: 'Milano',
    })
    expect(data.telephone).toBe('+39 02 3651 7680')
    expect(data.foundingDate).toBe('2016')
    expect(data.openingHoursSpecification).toHaveLength(1)
    expect(String(data.hasMenu)).toMatch(/\/en\/menu$/)
  })

  it('cannot break out of the script tag', () => {
    expect(jsonLdString({ name: '</script><script>alert(1)</script>' })).not.toContain('</script>')
  })
})
