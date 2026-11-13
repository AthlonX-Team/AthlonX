'use client'

import { ChevronDown } from 'lucide-react'
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { StyledSelectList } from './styled-select-list'

export type StyledSelectOption = {
  value: string
  label: string
  disabled?: boolean
}

type StyledSelectProps = {
  label: string
  value: string
  options: StyledSelectOption[]
  onChange: (value: string) => void
  name?: string
  id?: string
  placeholder?: string
  disabled?: boolean
  required?: boolean
  // panel: tokens del sistema (--ax-*), para pantallas nuevas como el registro.
  variant?: 'dark' | 'light' | 'panel'
  className?: string
}

export function StyledSelect({
  label,
  value,
  options,
  onChange,
  name,
  id,
  placeholder = 'Seleccionar',
  disabled = false,
  required = false,
  variant = 'dark',
  className = '',
}: StyledSelectProps) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const listboxId = useId()
  const selectedOption = options.find((option) => option.value === value)
  const dark = variant === 'dark'
  const panel = variant === 'panel'

  useEffect(() => {
    function closeOnOutsideClick(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', closeOnOutsideClick)
    return () => document.removeEventListener('mousedown', closeOnOutsideClick)
  }, [])

  function selectOption(nextValue: string) {
    onChange(nextValue)
    setOpen(false)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (disabled) return
    if (event.key === 'Escape') {
      setOpen(false)
      return
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      setOpen((current) => !current)
    }
    if (event.key === 'ArrowDown' && !open) {
      event.preventDefault()
      setOpen(true)
    }
  }

  const trigger = panel ? (
    <button
      id={id}
      type="button"
      disabled={disabled}
      aria-haspopup="listbox"
      aria-expanded={open}
      aria-controls={listboxId}
      onClick={() => setOpen((current) => !current)}
      onKeyDown={handleKeyDown}
      className={[
        'mt-1.5 flex h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-[10px] border bg-[var(--ax-surface-sunken)] px-3 text-left text-sm text-[var(--ax-text)]',
        'outline-none transition-colors duration-150 hover:border-[var(--ax-accent-line)] disabled:cursor-not-allowed disabled:opacity-50',
        open ? 'border-[var(--ax-accent-text)]' : 'border-[var(--ax-line-strong)]',
      ].join(' ')}
    >
      <span className={selectedOption ? '' : 'text-[var(--ax-muted)]'}>{selectedOption?.label || placeholder}</span>
      <ChevronDown size={16} className={`shrink-0 transition-transform duration-150 ${open ? 'rotate-180 text-[var(--ax-accent-text)]' : 'text-[var(--ax-muted)]'}`} />
    </button>
  ) : (
    <button
      id={id}
      type="button"
      disabled={disabled}
      aria-haspopup="listbox"
      aria-expanded={open}
      aria-controls={listboxId}
      onClick={() => setOpen((current) => !current)}
      onKeyDown={handleKeyDown}
      className={[
        'mt-2 flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-[5px] border px-4 py-3 text-left text-sm font-semibold outline-none',
        'transition focus:border-[#b4ff45] disabled:cursor-not-allowed disabled:opacity-50',
        dark ? 'border-[#31556b] bg-[#0d2232] text-white hover:border-[#b4ff45]/70' : 'border-slate-300 bg-white text-[#17212b] hover:border-[#70b719]',
      ].join(' ')}
    >
      <span className={selectedOption ? '' : dark ? 'text-slate-500' : 'text-slate-400'}>{selectedOption?.label || placeholder}</span>
      <ChevronDown size={17} className={`shrink-0 transition ${open ? 'rotate-180 text-[#b4ff45]' : dark ? 'text-slate-400' : 'text-slate-500'}`} />
    </button>
  )

  return (
    <div ref={containerRef} className={`relative min-w-0 ${className}`}>
      {panel ? (
        <label className="block text-[13px] font-semibold text-[var(--ax-text-secondary)]">
          {label}
          {trigger}
        </label>
      ) : (
        <label className={`block text-sm font-bold ${dark ? 'text-slate-200' : 'text-[#17212b]'}`}>
          {label}
          {trigger}
        </label>
      )}
      {(required || name) && (
        <input
          type="text"
          name={name}
          tabIndex={-1}
          aria-hidden="true"
          required={required}
          readOnly
          value={value}
          className="pointer-events-none absolute h-px w-px opacity-0"
        />
      )}
      {open && !disabled && <StyledSelectList listboxId={listboxId} label={label} options={options} value={value} variant={variant} onSelect={selectOption} />}
    </div>
  )
}
