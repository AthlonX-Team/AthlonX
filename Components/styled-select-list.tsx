'use client'

import { Check } from 'lucide-react'
import type { StyledSelectOption } from './styled-select'

// Lista desplegable de StyledSelect: opciones con su estado de selección, en tema oscuro, claro o de panel.
export function StyledSelectList({
  listboxId,
  label,
  options,
  value,
  variant,
  onSelect,
}: {
  listboxId: string
  label: string
  options: StyledSelectOption[]
  value: string
  variant: 'dark' | 'light' | 'panel'
  onSelect: (value: string) => void
}) {
  const dark = variant === 'dark'
  if (variant === 'panel')
    return (
      <div
        id={listboxId}
        role="listbox"
        aria-label={label}
        className={[
          'ax-drop-in absolute left-0 right-0 z-[70] mt-2 max-h-64 overflow-y-auto rounded-[10px] border border-[var(--ax-line-strong)]',
          'bg-[var(--ax-surface-raised)] p-1 shadow-[var(--ax-shadow-pop)]',
        ].join(' ')}
      >
        {options.length ? (
          options.map((option) => (
            <button
              key={option.value}
              type="button"
              role="option"
              disabled={option.disabled}
              aria-disabled={option.disabled || undefined}
              aria-selected={option.value === value}
              onClick={() => onSelect(option.value)}
              className={[
                'flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors',
                option.disabled ? 'cursor-not-allowed opacity-40' : 'cursor-pointer',
                option.value === value
                  ? 'bg-[var(--ax-accent)] font-semibold text-[var(--ax-on-accent)]'
                  : 'text-[var(--ax-text-secondary)] hover:bg-[var(--ax-hover)] hover:text-[var(--ax-text)]',
              ].join(' ')}
            >
              <span>{option.label}</span>
              {option.value === value && <Check size={15} />}
            </button>
          ))
        ) : (
          <p className="px-3 py-3 text-sm text-[var(--ax-muted)]">No hay opciones disponibles</p>
        )}
      </div>
    )

  return (
    <div
      id={listboxId}
      role="listbox"
      aria-label={label}
      className={[
        'absolute left-0 right-0 z-[70] mt-2 max-h-64 overflow-y-auto rounded-[5px] border p-1 shadow-2xl backdrop-blur-xl',
        dark ? 'border-[#31556b] bg-[#0a1722]/[.98]' : 'border-slate-300 bg-white',
      ].join(' ')}
    >
      {options.length ? (
        options.map((option) => (
          <button
            key={option.value}
            type="button"
            role="option"
            disabled={option.disabled}
            aria-disabled={option.disabled || undefined}
            aria-selected={option.value === value}
            onClick={() => onSelect(option.value)}
            className={[
              'flex w-full items-center justify-between gap-3 rounded-[5px] px-3 py-2.5 text-left text-sm transition',
              option.disabled ? 'cursor-not-allowed opacity-40' : 'cursor-pointer',
              option.value === value
                ? 'bg-[#b4ff45] font-bold text-[#07131e]'
                : dark
                  ? 'text-slate-200 hover:bg-white/10 hover:text-white'
                  : 'text-[#17212b] hover:bg-slate-100',
            ].join(' ')}
          >
            <span>{option.label}</span>
            {option.value === value && <Check size={15} />}
          </button>
        ))
      ) : (
        <p className={`px-3 py-3 text-sm ${dark ? 'text-slate-500' : 'text-slate-400'}`}>No hay opciones disponibles</p>
      )}
    </div>
  )
}
