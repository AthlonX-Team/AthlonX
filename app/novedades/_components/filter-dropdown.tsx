'use client'

import { Check, ChevronDown } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'

export type DropdownOption = { value: string; label: string }

// Selector con el diseño del sitio (sin la lista nativa del navegador). Se cierra con Escape o al hacer clic fuera.
export function FilterDropdown({ label, value, options, onChange }: { label: string; value: string; options: DropdownOption[]; onChange: (value: string) => void }) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const listId = useId()
  const current = options.find((option) => option.value === value) ?? options[0]

  useEffect(() => {
    if (!open) return
    const close = (event: MouseEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  return (
    <div ref={box} className="relative">
      <p className="mb-1.5 text-xs font-semibold text-slate-400">{label}</p>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((current) => !current)}
        className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-[10px] border bg-[#061019]/80 px-3 py-2.5 text-left text-sm text-white transition-colors ${
          open ? 'border-[#B4FF45]/60' : 'border-white/15 hover:border-white/30'
        }`}
      >
        <span className="truncate">{current?.label}</span>
        <ChevronDown size={16} aria-hidden="true" className={`shrink-0 text-slate-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ul id={listId} role="listbox" aria-label={label} className="absolute inset-x-0 top-full z-20 mt-1.5 max-h-64 overflow-auto rounded-[10px] border border-white/15 bg-[#0b1620] p-1 shadow-xl shadow-black/40">
          {options.map((option) => {
            const selected = option.value === value
            return (
              <li key={option.value || 'todas'} role="option" aria-selected={selected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(option.value)
                    setOpen(false)
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-[8px] px-3 py-2 text-left text-sm transition-colors ${
                    selected ? 'bg-[#B4FF45]/15 text-[#d9ffb1]' : 'text-slate-200 hover:bg-white/[0.06]'
                  }`}
                >
                  {option.label}
                  {selected && <Check size={14} aria-hidden="true" />}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
