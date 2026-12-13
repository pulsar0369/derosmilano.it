import type { Block } from 'payload'

/** A heading with formatted text (rich text). */
export const TextBlock: Block = {
  slug: 'text',
  labels: { singular: 'Text', plural: 'Text sections' },
  interfaceName: 'TextBlock',
  fields: [
    { name: 'heading', type: 'text', localized: true, maxLength: 160 },
    { name: 'content', type: 'richText', localized: true, required: true },
  ],
}

/** An image next to a heading and text, for editorial layouts. */
export const ImageTextBlock: Block = {
  slug: 'imageText',
  labels: { singular: 'Image + text', plural: 'Image + text sections' },
  interfaceName: 'ImageTextBlock',
  fields: [
    { name: 'eyebrow', type: 'text', localized: true, maxLength: 60 },
    { name: 'heading', type: 'text', localized: true, maxLength: 160 },
    { name: 'content', type: 'richText', localized: true, required: true },
    { name: 'image', type: 'upload', relationTo: 'media', required: true },
    {
      name: 'imagePosition',
      type: 'select',
      defaultValue: 'right',
      options: [
        { label: 'Left', value: 'left' },
        { label: 'Right', value: 'right' },
      ],
    },
  ],
}

export const pageBlocks = [TextBlock, ImageTextBlock]
