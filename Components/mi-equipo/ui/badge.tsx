'use client'

import { ReactNode } from 'react'
import { BadgeTone } from './types'
import { badgeTones, cx } from './utils'

export function Badge({ tone = 'neutral', dot = tone !== 'neutral', children, className }: { tone?: BadgeTone; dot?: boolean; children: ReactNode; className?: string }) {
  return (
    <span className={cx('inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold whitespace-nowrap', badgeTones[tone], className)}>
      {dot && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  )
}

// Cabecera de página del rediseño: título en Bebas Neue, descripción y acciones a la derecha.
