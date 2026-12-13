'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useCallback, useEffect, useRef, useState } from 'react'

import { cn } from '@/lib/cn'
import type { GalleryCategory } from '@/lib/gallery'

export type GalleryItem = {
  id: number
  src: string
  width: number
  height: number
  alt: string
  category: GalleryCategory
  objectPosition: string
}

/** Filterable photo grid with an accessible lightbox (native <dialog>: focus trap and Escape built in). */
export function GalleryGrid({ items, categories }: { items: GalleryItem[]; categories: GalleryCategory[] }) {
  const t = useTranslations('gallery')
  const [filter, setFilter] = useState<GalleryCategory | 'all'>('all')
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)

  const visible = filter === 'all' ? items : items.filter((item) => item.category === filter)
  const current = openIndex === null ? null : visible[openIndex]

  const close = useCallback(() => dialogRef.current?.close(), [])
  const step = useCallback(
    (delta: number) => setOpenIndex((i) => (i === null ? i : (i + delta + visible.length) % visible.length)),
    [visible.length],
  )

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (openIndex !== null && !dialog.open) dialog.showModal()
  }, [openIndex])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    const onClose = () => {
      setOpenIndex(null)
      triggerRef.current?.focus()
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') step(1)
      if (event.key === 'ArrowLeft') step(-1)
    }
    dialog.addEventListener('close', onClose)
    dialog.addEventListener('keydown', onKey)
    return () => {
      dialog.removeEventListener('close', onClose)
      dialog.removeEventListener('keydown', onKey)
    }
  }, [step])

  return (
    <div>
      {categories.length > 1 ? (
        <div role="group" aria-label={t('filter')} className="mb-10 flex flex-wrap gap-2">
          {(['all', ...categories] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
              className={cn(
                'min-h-11 border px-5 text-xs font-medium uppercase tracking-wide-caps transition-colors',
                filter === value ? 'border-olive bg-olive text-ivory' : 'border-olive/25 text-charcoal hover:border-olive',
              )}
            >
              {value === 'all' ? t('all') : t(`categories.${value}`)}
            </button>
          ))}
        </div>
      ) : null}

      <ul className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>li]:mb-4">
        {visible.map((item, index) => (
          <li key={item.id} className="break-inside-avoid">
            <button
              type="button"
              onClick={(event) => {
                triggerRef.current = event.currentTarget
                setOpenIndex(index)
              }}
              aria-label={t('open', { alt: item.alt })}
              className="group block w-full overflow-hidden"
            >
              <Image
                src={item.src}
                alt=""
                width={item.width}
                height={item.height}
                sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                className="h-auto w-full transition-transform duration-700 ease-out-soft group-hover:scale-[1.03]"
                style={{ objectPosition: item.objectPosition }}
              />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label={current?.alt}
        className="on-dark m-0 h-full max-h-none w-full max-w-none bg-charcoal/95 p-0 text-ivory backdrop:bg-charcoal/80"
        onClick={(event) => {
          if (event.target === event.currentTarget) close()
        }}
      >
        {current ? (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between px-4 py-3 sm:px-8">
              <p className="text-sm text-stone-light" aria-live="polite">
                {t('counter', { current: (openIndex ?? 0) + 1, total: visible.length })}
              </p>
              <button type="button" onClick={close} className="inline-flex min-h-11 items-center px-3 text-sm uppercase tracking-wide-caps">
                {t('close')} <span aria-hidden="true" className="ml-2 text-xl">×</span>
              </button>
            </div>
            <figure className="relative flex-1">
              <Image src={current.src} alt={current.alt} fill sizes="100vw" className="object-contain" />
            </figure>
            <figcaption className="px-4 py-3 text-center text-sm text-ivory/80 sm:px-8">{current.alt}</figcaption>
            <div className="flex justify-between px-4 pb-6 sm:px-8">
              <button type="button" onClick={() => step(-1)} className="inline-flex min-h-11 items-center px-3 text-sm uppercase tracking-wide-caps">
                <span aria-hidden="true">←</span>
                <span className="ml-2">{t('previous')}</span>
              </button>
              <button type="button" onClick={() => step(1)} className="inline-flex min-h-11 items-center px-3 text-sm uppercase tracking-wide-caps">
                <span className="mr-2">{t('next')}</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        ) : null}
      </dialog>
    </div>
  )
}
