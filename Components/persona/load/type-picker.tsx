'use client'

import { ChevronDown } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { inputClass } from '../../mi-equipo/ui'
import { questionTypes } from './constants'

// Selector de tipo de pregunta. Reemplaza al <select> del navegador, que no se puede
// estilizar y rompía con el resto de la interfaz.
export function TypePicker({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const current = questionTypes.find((t) => t.value === value) ?? questionTypes[0]
  const CurrentIcon = current.icon

  useEffect(() => {
    if (!open) return
    function onPointer(event: MouseEvent) {
      if (box.current && !box.current.contains(event.target as Node)) setOpen(false)
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`${inputClass} flex cursor-pointer items-center justify-between gap-2 text-left`}
      >
        <span className="flex min-w-0 items-center gap-2">
          <CurrentIcon size={16} aria-hidden="true" className="shrink-0 text-[var(--ax-muted)]" />
          <span className="truncate">{current.label}</span>
        </span>
        <ChevronDown size={16} aria-hidden="true" className={`shrink-0 text-[var(--ax-muted)] transition-transform duration-150 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ul
          role="listbox"
          aria-label="Tipo de pregunta"
          className={[
            'absolute left-0 right-0 top-full z-20 mt-1 max-h-72 overflow-auto rounded-[12px] border border-[var(--ax-line-strong)]',
            'bg-[var(--ax-surface-raised)] p-1 shadow-[0_12px_32px_rgba(0,0,0,.35)]',
          ].join(' ')}
        >
          {questionTypes.map((t) => {
            const Icon = t.icon
            return (
              <li key={t.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={t.value === value}
                  onClick={() => {
                    onChange(t.value)
                    setOpen(false)
                  }}
                  className={[
                    'flex w-full cursor-pointer items-center gap-2 rounded-[8px] px-3 py-2 text-left text-sm',
                    'transition-colors',
                    t.value === value ? 'bg-[var(--ax-accent-soft)] font-semibold text-[var(--ax-text)]' : 'text-[var(--ax-text-secondary)] hover:bg-[var(--ax-hover)] hover:text-[var(--ax-text)]',
                  ].join(' ')}
                >
                  <Icon size={16} aria-hidden="true" className="shrink-0 text-[var(--ax-muted)]" />
                  {t.label}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
