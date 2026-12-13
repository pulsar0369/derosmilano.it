import type { RestaurantInfo } from '@/payload-types'

/** Postal address as an <address> element; renders nothing if no address is set. */
export function AddressBlock({ info, className }: { info: RestaurantInfo; className?: string }) {
  const a = info.address
  if (!a?.street) return null
  return (
    <address className={className ?? 'not-italic'}>
      {a.street}
      <br />
      {[a.postalCode, a.city, a.region].filter(Boolean).join(' ')}
    </address>
  )
}

/** "tel:" link target from a display phone number. */
export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`
