/**
 * Minimal helpers to write Payload rich text (Lexical JSON) from plain strings in the seed.
 */
type Node = Record<string, unknown>

const text = (value: string, format = 0): Node => ({
  type: 'text',
  text: value,
  format,
  detail: 0,
  mode: 'normal',
  style: '',
  version: 1,
})

const element = (type: string, children: Node[], extra: Node = {}): Node => ({
  type,
  children,
  direction: 'ltr',
  format: '',
  indent: 0,
  version: 1,
  ...extra,
})

export type RichBlock = string | { h2: string } | { h3: string } | { ul: string[] }

/** Builds a rich-text document from paragraphs, headings and bullet lists. "**x**" at the start of a line becomes bold. */
export const richText = (blocks: RichBlock[]) => ({
  root: element(
    'root',
    blocks.map((block) => {
      if (typeof block === 'string') {
        const bold = block.match(/^\*\*(.+?)\*\*\s*(.*)$/)
        return element(
          'paragraph',
          bold ? [text(bold[1], 1), text(bold[2] ? ` ${bold[2]}` : '')] : [text(block)],
          {
            textFormat: 0,
            textStyle: '',
          },
        )
      }
      if ('h2' in block) return element('heading', [text(block.h2)], { tag: 'h2' })
      if ('h3' in block) return element('heading', [text(block.h3)], { tag: 'h3' })
      return element(
        'list',
        block.ul.map((item, i) => element('listitem', [text(item)], { value: i + 1 })),
        { listType: 'bullet', start: 1, tag: 'ul' },
      )
    }),
  ),
})
