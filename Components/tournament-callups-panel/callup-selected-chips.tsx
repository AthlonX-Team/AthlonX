'use client'

import { X } from 'lucide-react'
import { CallupEditorV2Props } from './types'

type SelectedChipsProps = {
  selectedPlayers: CallupEditorV2Props['eligiblePlayers']
  playerShirtNumbers: CallupEditorV2Props['playerShirtNumbers']
  canEditSelection: boolean
  togglePlayer: (playerId: string) => void
}

// Jugadores ya añadidos a la lista, con su número. Mientras se puede editar, cada uno se quita con un toque.
export function CallupSelectedChips({ selectedPlayers, playerShirtNumbers, canEditSelection, togglePlayer }: SelectedChipsProps) {
  return (
    <div>
      <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--ax-muted)]">Jugadores añadidos a la lista</p>
      <div className="flex flex-wrap gap-2">
        {selectedPlayers.map((player) => (
          <button
            key={player.player_id}
            type="button"
            disabled={!canEditSelection}
            onClick={() => togglePlayer(player.player_id)}
            className={[
              'inline-flex items-center gap-2 rounded-full border border-[var(--ax-accent-line)] bg-[var(--ax-accent-soft)]',
              'px-3 py-1.5 text-xs font-semibold text-[var(--ax-accent-text)] disabled:cursor-default',
            ].join(' ')}
          >
            {player.full_name} #{playerShirtNumbers[player.player_id] || '--'}
            {canEditSelection && <X size={13} />}
          </button>
        ))}
      </div>
    </div>
  )
}
