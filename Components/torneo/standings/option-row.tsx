'use client'

import { cx } from '../../mi-equipo/ui'

export function OptionRow({ selected, label, detail, onSelect, preview }: { selected: boolean; label: string; detail: string; onSelect: () => void; preview?: React.ReactNode }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cx(
        'flex w-full cursor-pointer items-center gap-3 rounded-[10px] border px-3.5 py-3 text-left transition-[background-color,border-color] duration-150',
        selected ? 'border-[var(--ax-accent-line)] bg-[var(--ax-accent-soft)]' : 'border-[var(--ax-line)] bg-[var(--ax-surface-raised)] hover:border-[var(--ax-line-strong)]'
      )}
    >
      {preview}
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] font-semibold text-[var(--ax-text)]">{label}</span>
        <span className="mt-0.5 block text-xs text-[var(--ax-muted)]">{detail}</span>
      </span>
      <span aria-hidden="true" className={cx('h-[18px] w-[18px] shrink-0 rounded-full', selected ? 'border-[5px] border-[var(--ax-accent)]' : 'border-[1.5px] border-[var(--ax-line-strong)]')} />
    </button>
  )
}

// Miniaturas de los tres diseños de PDF (mismas que en Figma). Representan papel e imagen,
// así que usan colores fijos y no los tokens del tema.
