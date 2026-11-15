'use client'

import { Check, LockKeyhole } from 'lucide-react'
import { cx } from '../mi-equipo/ui'
import { StyledSelect } from '../styled-select'
import { CallupEditorV2Props } from './types'

type InactiveProps = {
  selectedPlayers: CallupEditorV2Props['eligiblePlayers']
  inactivePlayerId: CallupEditorV2Props['inactivePlayerId']
  setInactivePlayerId: CallupEditorV2Props['setInactivePlayerId']
  canSelectInactivePlayer: boolean
  locked: boolean
  saving: boolean
  onMarkInactive: CallupEditorV2Props['onMarkInactive']
}

// Jugador 13: marca quién no participa en la jornada cuando la lista ya está completa.
export function CallupInactivePlayer({ selectedPlayers, inactivePlayerId, setInactivePlayerId, canSelectInactivePlayer, locked, saving, onMarkInactive }: InactiveProps) {
  const disabled = !canSelectInactivePlayer || locked
  return (
    <div className="rounded-[5px] border border-[var(--ax-line-strong)] bg-[var(--ax-surface-sunken)] p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--ax-muted)]">Jugador 13</p>
          <p className="mt-1 text-sm text-[var(--ax-text-secondary)]">Marca quién no participará en esta jornada.</p>
        </div>
        <LockKeyhole className="text-[var(--ax-accent-text)]" size={19} />
      </div>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row">
        <StyledSelect
          label="Jugador 13"
          value={inactivePlayerId}
          onChange={setInactivePlayerId}
          disabled={disabled}
          options={[{ value: '', label: 'Seleccionar jugador 13' }, ...selectedPlayers.map((player) => ({ value: player.player_id, label: player.full_name }))]}
          className="min-w-0 flex-1"
        />
        <button
          type="button"
          onClick={onMarkInactive}
          disabled={!inactivePlayerId || saving || disabled}
          className={cx(
            'inline-flex cursor-pointer items-center justify-center gap-2 rounded-[5px] border border-[var(--ax-accent)]',
            'px-4 py-3 text-sm font-bold text-[var(--ax-accent-text)] disabled:cursor-not-allowed disabled:opacity-50'
          )}
        >
          <Check size={16} />
          Confirmar
        </button>
      </div>
    </div>
  )
}
