'use client'

import { cx, initialsOf } from './utils'

export function EntityMark({ name, src, size = 44 }: { name: string; src?: string | null; size?: 40 | 44 | 64 }) {
  return (
    <span
      className={cx(
        'flex shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] font-bold text-[var(--ax-text)]',
        size === 40 ? 'h-10 w-10 text-[13px]' : size === 64 ? 'h-14 w-14 text-lg sm:h-16 sm:w-16 sm:text-xl' : 'h-11 w-11 text-sm'
      )}
    >
      {src ? <img src={src} alt="" className="h-full w-full object-cover" /> : initialsOf(name)}
    </span>
  )
}
