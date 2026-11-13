'use client'

import { Search, X } from 'lucide-react'
import { cx, inputClass } from './utils'

export function SearchField({ value, onChange, placeholder, label, className }: { value: string; onChange: (value: string) => void; placeholder: string; label: string; className?: string }) {
  return (
    <label className={cx('relative block', className)}>
      <span className="sr-only">{label}</span>
      <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ax-muted)]" />
      <input type="search" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className={cx(inputClass, 'pl-9 [&::-webkit-search-cancel-button]:hidden')} />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Limpiar búsqueda"
          className={'absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-[var(--ax-muted)] ' +
            'hover:bg-[var(--ax-hover)] hover:text-[var(--ax-text)]'}
        >
          <X size={14} />
        </button>
      )}
    </label>
  )
}
