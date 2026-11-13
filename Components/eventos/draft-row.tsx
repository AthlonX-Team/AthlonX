'use client'

import { LockKeyhole, Pencil, Trash2, Trophy } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { Button, ButtonLink, FieldLabel, IconButton, IconTile, buttonClass, cx, inputClass } from '../mi-equipo/ui'
import { EventTournament, savedAgo } from './event-cards'

export function DraftRow({ tournament, label, onDelete }: { tournament: EventTournament; label?: string; onDelete: (password: string) => Promise<string | null> }) {
  const [confirming, setConfirming] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)
  const missing = !tournament.start_date || !tournament.end_date ? 'Faltan las fechas' : !tournament.location ? 'Falta la sede' : ''
  const meta = [label, savedAgo(tournament.created_at), missing].filter(Boolean).join(' · ')
  const continueHref = `/torneos/ver/${tournament.id}?editar=1`

  async function confirm() {
    setDeleting(true)
    const failure = await onDelete(password)
    setDeleting(false)
    if (failure) setError(failure)
  }

  function cancel() {
    setConfirming(false)
    setPassword('')
    setError('')
  }

  return (
    <li className="border-b border-[var(--ax-line)] py-3.5 last:border-b-0 sm:px-4">
      <div className="flex items-center gap-3 sm:gap-4">
        <IconTile icon={Trophy} tone="muted" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-[var(--ax-text)] sm:text-[15px]">{tournament.name}</p>
          <p className="mt-0.5 text-xs leading-[18px] text-[var(--ax-muted)]">{meta}</p>
        </div>
        <span className="hidden sm:block">
          <ButtonLink href={continueHref} size="sm" icon={Pencil}>
            Continuar
          </ButtonLink>
        </span>
        <Link
          href={continueHref}
          aria-label={`Continuar ${tournament.name}`}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[var(--ax-line-strong)] text-[var(--ax-text)] sm:hidden"
        >
          <Pencil size={16} aria-hidden="true" />
        </Link>
        <IconButton
          icon={Trash2}
          label={`Eliminar ${tournament.name}`}
          size={36}
          aria-expanded={confirming}
          onClick={() => setConfirming(true)}
          className="border-transparent text-[var(--ax-text-secondary)] hover:border-[var(--ax-danger-line)] hover:bg-[var(--ax-danger-soft)] hover:text-[var(--ax-danger-text)]"
        />
      </div>
      {confirming && (
        <form
          onSubmit={(event) => {
            event.preventDefault()
            void confirm()
          }}
          className="ax-drop-in mt-3 space-y-3 rounded-[14px] border border-[var(--ax-danger-line)] bg-[var(--ax-danger-soft)] p-4"
        >
          <div>
            <p className="text-sm font-semibold text-[var(--ax-text)] [overflow-wrap:anywhere]">¿Eliminar “{tournament.name}”?</p>
            <p className="mt-1 text-[13px] leading-5 text-[var(--ax-text-secondary)]">Se borran el torneo, su división inicial y la configuración guardada. Esta acción no se puede deshacer.</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
            <label className="block min-w-0 flex-1">
              <FieldLabel>Contraseña de la cuenta</FieldLabel>
              <span className="relative block">
                <LockKeyhole size={15} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--ax-muted)]" />
                <input
                  autoFocus
                  required
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value)
                    setError('')
                  }}
                  placeholder="Escribe tu contraseña"
                  className={cx(inputClass, 'pl-9')}
                />
              </span>
            </label>
            <div className="flex gap-2">
              <Button variant="ghost" disabled={deleting} onClick={cancel} className="flex-1 sm:flex-none">
                Cancelar
              </Button>
              <button type="submit" disabled={!password || deleting} className={cx(buttonClass('danger'), 'flex-1 sm:flex-none')}>
                <Trash2 size={16} aria-hidden="true" />
                {deleting ? 'Eliminando…' : 'Eliminar borrador'}
              </button>
            </div>
          </div>
          {error && (
            <p role="alert" className="text-[13px] font-medium text-[var(--ax-danger-text)]">
              {error}
            </p>
          )}
        </form>
      )}
    </li>
  )
}
