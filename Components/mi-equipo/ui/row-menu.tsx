'use client'

import { MoreHorizontal } from 'lucide-react'
import Link from 'next/link'
import { useRef, useState } from 'react'
import { MenuItem } from './types'
import { cx, focusRing, useDismiss } from './utils'

export function RowMenu({ label, items }: { label: string; items: MenuItem[] }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const close = () => setOpen(false)
  useDismiss(ref, open, close)
  if (!items.length) return <span className="h-9 w-9 shrink-0" aria-hidden="true" />
  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className={cx(
          'flex h-9 w-9 cursor-pointer items-center justify-center rounded-[10px] text-[var(--ax-muted)] ' +
          'transition-[background-color,border-color,color] duration-150 hover:bg-[var(--ax-surface-raised)] hover:text-[var(--ax-text)]',
          open && 'border border-[var(--ax-line-strong)] bg-[var(--ax-surface-raised)] text-[var(--ax-text)]',
          focusRing
        )}
      >
        <MoreHorizontal size={18} aria-hidden="true" />
      </button>
      {open && (
        <div
          role="menu"
          className="ax-drop-in absolute right-0 top-full z-40 mt-1.5 w-60 rounded-xl border border-[var(--ax-line-strong)] bg-[var(--ax-surface-raised)] p-1.5 shadow-[var(--ax-shadow-pop)]"
        >
          {items.map(({ label: itemLabel, icon: Icon, onSelect, href, tone, separated }) => {
            const className = cx(
              'flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-left text-sm font-medium transition-colors duration-100',
              tone === 'danger' ? 'text-[var(--ax-danger-text)] hover:bg-[var(--ax-danger-soft)]' : 'text-[var(--ax-text)] hover:bg-[var(--ax-hover)]'
            )
            const content = (
              <>
                <Icon size={16} aria-hidden="true" className="shrink-0" />
                {itemLabel}
              </>
            )
            return (
              <div key={itemLabel}>
                {separated && <div className="my-1 h-px bg-[var(--ax-line)]" />}
                {href ? (
                  <Link role="menuitem" href={href} onClick={close} className={className}>
                    {content}
                  </Link>
                ) : (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      close()
                      onSelect?.()
                    }}
                    className={className}
                  >
                    {content}
                  </button>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
