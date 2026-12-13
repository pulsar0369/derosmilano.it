'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'

import { buttonClasses } from '@/components/ui/Button'

/**
 * Click-to-load Google map: nothing is requested from Google until the visitor
 * chooses to show the map (no tracking, no cookie banner needed).
 */
export function MapEmbed({ query, name, mapsUrl }: { query: string; name: string; mapsUrl?: string | null }) {
  const t = useTranslations('map')
  const [loaded, setLoaded] = useState(false)
  const src = `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden bg-ivory sm:aspect-[16/10]">
      {loaded ? (
        <iframe
          src={src}
          title={t('frameTitle', { name })}
          className="absolute inset-0 h-full w-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 p-6 text-center">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-10 w-10 text-champagne-deep" fill="none" stroke="currentColor" strokeWidth="1.2">
            <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" />
            <circle cx="12" cy="9.5" r="2.5" />
          </svg>
          <p className="max-w-sm text-sm leading-relaxed text-stone-deep">{t('notice')}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => setLoaded(true)} className={buttonClasses('solid', 'light')}>
              {t('load')}
            </button>
            {mapsUrl ? (
              <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className={buttonClasses('outline', 'light')}>
                {t('open')}
              </a>
            ) : null}
          </div>
        </div>
      )}
    </div>
  )
}
