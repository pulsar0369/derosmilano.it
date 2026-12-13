import { getTranslations } from 'next-intl/server'

import type { Locale } from '@/i18n/routing'
import { formatPrice } from '@/lib/menu'
import type { MenuItem } from '@/payload-types'

/** One dish: name, description, labels and (only if confirmed) price. */
export async function MenuItemRow({ item, locale }: { item: MenuItem; locale: Locale }) {
  const t = await getTranslations('menu')
  const price = formatPrice(item.price, locale)
  const allergens = item.allergens ?? []
  const dietary = item.dietary ?? []

  return (
    <li className="grid grid-cols-[1fr_auto] gap-x-6 border-b border-champagne/25 py-6 last:border-b-0">
      <div>
        <h3 className="font-display text-2xl leading-snug md:text-[1.65rem]">{item.name}</h3>
        {item.description ? <p className="mt-2 text-stone-deep">{item.description}</p> : null}
        {item.seasonal || dietary.length || allergens.length ? (
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs uppercase tracking-[0.14em] text-champagne-deep">
            {item.seasonal ? <span>{t('seasonal')}</span> : null}
            {dietary.map((d) => (
              <span key={d}>{t(`dietaryNames.${d}`)}</span>
            ))}
            {allergens.length ? (
              <span className="normal-case tracking-normal text-stone-deep">
                {t('allergens')}: {allergens.map((a) => t(`allergenNames.${a}`)).join(', ')}
              </span>
            ) : null}
          </div>
        ) : null}
      </div>
      {price || item.priceNote ? (
        <p className="pt-1 text-right font-display text-xl tabular-nums">
          {price}
          {item.priceNote ? <span className="block font-sans text-xs text-stone-deep">{item.priceNote}</span> : null}
        </p>
      ) : null}
    </li>
  )
}
