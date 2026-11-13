'use client'

import { KeyboardEvent, ReactNode } from 'react'
import { cx } from './utils'

export function Card({
  children,
  className,
  labelledBy,
  role,
  tabIndex,
  onClick,
  onKeyDown,
}: {
  children: ReactNode
  className?: string
  labelledBy?: string
  role?: string
  tabIndex?: number
  onClick?: () => void
  onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void
}) {
  const props = { 'aria-labelledby': labelledBy, role, tabIndex, onClick, onKeyDown }
  return (
    <section {...props} className={cx('min-w-0 rounded-2xl border border-[var(--ax-line)] bg-[var(--ax-surface)] p-4 sm:rounded-[20px] sm:p-6', className)}>
      {children}
    </section>
  )
}
