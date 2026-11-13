'use client'

import { cx } from '../../mi-equipo/ui'

export function Switch({ checked, onChange, disabled = false, label }: { checked: boolean; onChange: (value: boolean) => void; disabled?: boolean; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cx(
        'relative h-6 w-10 shrink-0 cursor-pointer rounded-full transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50',
        checked ? 'bg-[var(--ax-accent)]' : 'bg-[var(--ax-line-strong)]'
      )}
    >
      <span
        aria-hidden="true"
        className={cx(
          'absolute top-[3px] h-[18px] w-[18px] rounded-full transition-[left,background-color] duration-150',
          checked ? 'left-[19px] bg-[var(--ax-on-accent)]' : 'left-[3px] bg-[var(--ax-text-secondary)]'
        )}
      />
    </button>
  )
}
