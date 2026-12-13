export const GALLERY_CATEGORIES = ['food', 'interior', 'service', 'experience'] as const

export type GalleryCategory = (typeof GALLERY_CATEGORIES)[number]
