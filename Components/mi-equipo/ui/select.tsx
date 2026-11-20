'use client'

import { Check, ChevronDown } from 'lucide-react'
import { useId, useRef, useState, KeyboardEvent } from 'react'
import { FieldLabel } from './field-label'
import { SelectOption } from './types'
import { cx, inputClass, useDismiss } from './utils'

export function Select({
  label,
  value,
  options,
  onChange,
  disabled,
  placeholder = 'Seleccionar',
  hideLabel = false,
}: {
  label: string
  value: string
  options: SelectOption[]
  onChange: (value: string) => void
  disabled?: boolean
  placeholder?: string
  hideLabel?: boolean
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const listId = useId()
  const selected = options.find((option) => option.value === value)
  useDismiss(ref, open, () => setOpen(false))

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const index = options.findIndex((option) => option.value === value)
      const next = options[(index + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length]
      if (next) onChange(next.value)
    }
  }

  return (
    <div ref={ref} className="relative min-w-0">
      {hideLabel ? <span className="sr-only">{label}</span> : <FieldLabel>{label}</FieldLabel>}
      <button
        type="button"
        disabled={disabled}
        aria-label={hideLabel ? label : undefined}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={onKeyDown}
        className={cx(inputClass, 'flex cursor-pointer items-center justify-between gap-2 text-left')}
      >
        <span className={cx('truncate', !selected && 'text-[var(--ax-muted)]')}>{selected?.label || placeholder}</span>
        <ChevronDown size={16} aria-hidden="true" className={cx('shrink-0 text-[var(--ax-muted)] transition-transform duration-150', open && 'rotate-180')} />
      </button>
      {open && (
        <div
          id={listId}
          role="listbox"
          aria-label={label}
          // La lista mide al menos lo que el campo y crece con la opción más larga, para que no se corte el texto.
          className={'ax-drop-in absolute left-0 z-40 mt-2 max-h-64 w-max min-w-full max-w-[calc(100vw-2rem)] overflow-y-auto rounded-xl border border-[var(--ax-line-strong)] ' +
            'bg-[var(--ax-surface-raised)] p-1.5 shadow-[var(--ax-shadow-pop)]'}
        >
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              role="option"
              aria-selected={option.value === value}
              onClick={() => {
                onChange(option.value)
                setOpen(false)
              }}
              className={cx(
                'flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 text-left text-sm',
                option.value === value ? 'bg-[var(--ax-accent-soft)] font-semibold text-[var(--ax-accent-text)]' : 'text-[var(--ax-text)] hover:bg-[var(--ax-hover)]'
              )}
            >
              {option.label}
              {option.value === value && <Check size={15} aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
