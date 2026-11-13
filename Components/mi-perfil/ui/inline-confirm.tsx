'use client'

import type { ReactNode } from 'react'
import { Button, cx } from '../../mi-equipo/ui'

export function InlineConfirm({
  title,
  description,
  confirmLabel,
  danger = false,
  busy = false,
  error,
  onConfirm,
  onCancel,
  children,
}: {
  title: string
  description?: string
  confirmLabel: string
  danger?: boolean
  busy?: boolean
  error?: string
  onConfirm: () => void
  onCancel: () => void
  children?: ReactNode
}) {
  return (
    <div
      role="group"
      aria-label={title}
      className={cx(
        'ax-drop-in mt-3 space-y-3 rounded-[14px] border p-4',
        danger ? 'border-[var(--ax-danger-line)] bg-[var(--ax-danger-soft)]' : 'border-[var(--ax-accent-line)] bg-[var(--ax-surface-raised)]'
      )}
    >
      <div>
        <p className="text-sm font-semibold text-[var(--ax-text)] [overflow-wrap:anywhere]">{title}</p>
        {description && <p className="mt-1 text-[13px] leading-5 text-[var(--ax-text-secondary)]">{description}</p>}
      </div>
      {children}
      {error && (
        <p role="alert" className="text-[13px] font-medium text-[var(--ax-danger-text)]">
          {error}
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="ghost" onClick={onCancel} disabled={busy}>
          Cancelar
        </Button>
        <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm} disabled={busy}>
          {busy ? 'Procesando…' : confirmLabel}
        </Button>
      </div>
    </div>
  )
}

// Confirmación breve de un guardado inmediato ("Guardado").
