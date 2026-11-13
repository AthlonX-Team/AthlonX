'use client'

import { ButtonHTMLAttributes } from 'react'
import type { LucideIcon } from 'lucide-react'
import { cx, focusRing } from './utils'

export function IconButton({ icon: Icon, label, size = 40, className, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { icon: LucideIcon; label: string; size?: 36 | 40 }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cx(
        'inline-flex shrink-0 cursor-pointer items-center justify-center rounded-[10px] border border-[var(--ax-line-strong)] text-[var(--ax-text)] ' +
        'transition-[background-color,border-color,color] duration-150 hover:border-[var(--ax-accent-text)] hover:bg-[var(--ax-hover)] ' +
        'disabled:cursor-not-allowed disabled:opacity-50',
        size === 36 ? 'h-9 w-9' : 'h-10 w-10',
        focusRing,
        className
      )}
      {...props}
    >
      <Icon size={size === 36 ? 17 : 18} aria-hidden="true" />
    </button>
  )
}
