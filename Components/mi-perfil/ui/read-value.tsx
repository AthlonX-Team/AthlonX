'use client'

import { cx } from '../../mi-equipo/ui';
import { CopyCodeButton } from './copy-code-button';
import { labelClass } from './utils';

export function ReadValue({ label, value, copyable = false, hint, empty = 'Sin registrar' }: { label: string; value: string; copyable?: boolean; hint?: string; empty?: string }) {
  return (
    <div className="min-w-0 space-y-1.5">
      <span className={labelClass}>{label}</span>
      <p className={cx('flex min-h-6 items-center gap-1 text-[15px] [overflow-wrap:anywhere]', value ? 'text-[var(--ax-text)]' : 'text-[var(--ax-muted)]')}>
        {value || empty}
        {copyable && value && <CopyCodeButton value={value} label={`Copiar ${label.toLowerCase()}`} />}
      </p>
      {hint && <p className="text-xs leading-[18px] text-[var(--ax-muted)]">{hint}</p>}
    </div>
  )
}

// Campo de texto. Sin edición (disabled) se muestra como dato de lectura, no como un campo apagado.
