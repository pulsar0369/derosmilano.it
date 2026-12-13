import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

import { Eyebrow } from './Eyebrow'

type Props = {
  eyebrow?: string | null
  heading?: string | null
  text?: string | null
  tone?: 'light' | 'dark'
  align?: 'left' | 'center'
  as?: 'h1' | 'h2'
  id?: string
  children?: ReactNode
  className?: string
}

export function SectionHeading({ eyebrow, heading, text, tone = 'light', align = 'left', as: Tag = 'h2', id, children, className }: Props) {
  if (!heading && !eyebrow && !text) return null
  const centered = align === 'center'
  return (
    <div className={cn('max-w-prose', centered && 'mx-auto text-center', className)}>
      {eyebrow ? <Eyebrow tone={tone} className={cn('mb-5', centered && 'justify-center')}>{eyebrow}</Eyebrow> : null}
      {heading ? (
        <Tag
          id={id}
          className={cn(
            'font-display text-4xl leading-[1.08] tracking-display sm:text-5xl lg:text-[3.5rem]',
            tone === 'dark' ? 'text-ivory' : 'text-charcoal',
          )}
        >
          {heading}
        </Tag>
      ) : null}
      {text ? (
        <p className={cn('mt-6 text-base leading-relaxed md:text-lg', tone === 'dark' ? 'text-ivory/85' : 'text-stone-deep')}>{text}</p>
      ) : null}
      {children}
    </div>
  )
}
