'use client'

import { useState } from 'react'
import { Check, LockKeyhole, X } from 'lucide-react'
import { Button, cx, inputClass } from '../../mi-equipo/ui'
import { SaveBarItem } from './types'

export function SaveBar({
  items,
  error,
  saving,
  initiallyConfirming = false,
  onDiscard,
  onConfirm,
}: {
  items: SaveBarItem[]
  error?: string
  saving?: boolean
  initiallyConfirming?: boolean
  onDiscard: () => void
  onConfirm: (password: string) => void | Promise<void>
}) {
  const [confirming, setConfirming] = useState(initiallyConfirming)
  const [expanded, setExpanded] = useState(false)
  const [password, setPassword] = useState('')
  const count = items.length
  return (
    <div
      role="region"
      aria-label="Cambios sin guardar"
      className="ax-drop-in sticky bottom-4 z-30 rounded-2xl border border-[var(--ax-line-strong)] bg-[var(--ax-surface-raised)] p-3 shadow-[var(--ax-shadow-pop)] sm:p-4"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-[var(--ax-text)]">
            {count} cambio{count === 1 ? '' : 's'} sin guardar
          </p>
          <button
            type="button"
            onClick={() => setExpanded((current) => !current)}
            className="mt-0.5 cursor-pointer text-left text-xs text-[var(--ax-muted)] underline-offset-2 hover:text-[var(--ax-text)] hover:underline"
          >
            {expanded
              ? 'Ocultar detalle'
              : items
                  .slice(0, 2)
                  .map((item) => item.label)
                  .join(' · ') + (count > 2 ? ` y ${count - 2} más` : '')}
          </button>
        </div>
        {confirming ? (
          <form
            onSubmit={(event) => {
              event.preventDefault()
              if (password) void onConfirm(password)
            }}
            className="flex flex-col gap-2 sm:flex-row sm:items-center"
          >
            <label className="relative block sm:w-60">
              <span className="sr-only">Contraseña de la cuenta</span>
              <LockKeyhole size={15} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ax-muted)]" />
              <input autoFocus type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Confirma con tu contraseña" className={cx(inputClass, 'pl-9')} />
            </label>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                onClick={() => {
                  setConfirming(false)
                  setPassword('')
                }}
                disabled={saving}
              >
                Cancelar
              </Button>
              <Button type="submit" variant="primary" icon={Check} disabled={!password || saving} className="flex-1 sm:flex-none">
                {saving ? 'Guardando…' : 'Confirmar y guardar'}
              </Button>
            </div>
          </form>
        ) : (
          <div className="flex gap-2">
            <Button variant="ghost" onClick={onDiscard} disabled={saving}>
              Descartar
            </Button>
            <Button variant="primary" icon={Check} onClick={() => setConfirming(true)} className="flex-1 sm:flex-none">
              Guardar cambios
            </Button>
          </div>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-3 rounded-[10px] bg-[var(--ax-danger-soft)] px-3 py-2 text-[13px] font-medium text-[var(--ax-danger-text)]">
          {error}
        </p>
      )}
      {expanded && (
        <ul className="mt-3 divide-y divide-[var(--ax-line)] border-t border-[var(--ax-line)]">
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-3 py-2.5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold text-[var(--ax-text)]">{item.label}</p>
                {item.detail && <p className="truncate text-xs text-[var(--ax-muted)]">{item.detail}</p>}
              </div>
              {item.onRemove && (
                <button
                  type="button"
                  onClick={item.onRemove}
                  aria-label={`Quitar ${item.label}`}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[var(--ax-muted)] hover:bg-[var(--ax-danger-soft)] hover:text-[var(--ax-danger-text)]"
                >
                  <X size={15} />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
