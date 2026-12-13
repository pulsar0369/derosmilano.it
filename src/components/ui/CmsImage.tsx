import Image from 'next/image'

import { cn } from '@/lib/cn'
import type { Media } from '@/payload-types'

/**
 * Payload returns absolute media URLs (with the server URL). Images served by
 * Payload itself are loaded through the same site, so use the path only.
 */
export const imageSrc = (url: string): string => {
  try {
    const parsed = new URL(url, 'http://local')
    return parsed.pathname.startsWith('/api/media/file/') ? `${parsed.pathname}${parsed.search}` : url
  } catch {
    return url
  }
}

type Props = {
  media: Media | number | null | undefined
  sizes: string
  className?: string
  imgClassName?: string
  priority?: boolean
  /** Fill the parent (which must be positioned and sized). Otherwise uses intrinsic dimensions. */
  fill?: boolean
  placeholderLabel?: string
  alt?: string
}

/**
 * Renders an image from the CMS with next/image (responsive sizes, modern
 * formats, lazy loading) and respects the editor's focal point. Images marked
 * as placeholders get a visible label so they are never mistaken for real photos.
 */
export function CmsImage({ media, sizes, className, imgClassName, priority, fill = true, placeholderLabel, alt }: Props) {
  if (!media || typeof media !== 'object' || !media.url) return null
  const objectPosition = `${media.focalX ?? 50}% ${media.focalY ?? 50}%`
  const altText = alt ?? media.alt ?? ''

  return (
    <div className={cn(fill && 'relative overflow-hidden', className)}>
      {fill ? (
        <Image
          src={imageSrc(media.url)}
          alt={altText}
          fill
          sizes={sizes}
          preload={priority}
          loading={priority ? 'eager' : undefined}
          fetchPriority={priority ? 'high' : undefined}
          className={cn('object-cover', imgClassName)}
          style={{ objectPosition }}
        />
      ) : (
        <Image
          src={imageSrc(media.url)}
          alt={altText}
          width={media.width ?? 1600}
          height={media.height ?? 1200}
          sizes={sizes}
          preload={priority}
          loading={priority ? 'eager' : undefined}
          fetchPriority={priority ? 'high' : undefined}
          className={cn('h-auto w-full', imgClassName)}
        />
      )}
      {media.isPlaceholder && placeholderLabel ? (
        <span className="absolute bottom-3 left-3 bg-charcoal/80 px-2 py-1 text-xs text-ivory">{placeholderLabel}</span>
      ) : null}
    </div>
  )
}
