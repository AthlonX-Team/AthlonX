'use client'

import { Check, Search } from 'lucide-react'
import { useState } from 'react'
import { CallupEditorV2Props } from './types'

type PickerProps = Pick<CallupEditorV2Props, 'eligiblePlayers' | 'selectedPlayerIds' | 'playerShirtNumbers' | 'rule'> & {
  selectedCount: number
  togglePlayer: (playerId: string) => void
  updateShirtNumber: (playerId: string, value: string) => void
}

// Buscador y selección de jugadores de la plantilla para la convocatoria, con número de camiseta.
export function CallupPlayerPicker({ eligiblePlayers, selectedPlayerIds, playerShirtNumbers, rule, selectedCount, togglePlayer, updateShirtNumber }: PickerProps) {
  const [playerQuery, setPlayerQuery] = useState('')
  const [playerSearch, setPlayerSearch] = useState('')
  const filteredPlayers = eligiblePlayers.filter((player) => player.full_name.toLowerCase().includes(playerSearch.trim().toLowerCase()))

  return (
    <div className="rounded-[5px] border border-[var(--ax-accent-line)] bg-[var(--ax-surface-sunken)] p-4">
      <label className="block text-sm font-semibold text-[var(--ax-text)]">
        Buscar jugador
        <div className="mt-2 flex gap-2">
          <input
            value={playerQuery}
            onChange={(event) => setPlayerQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                setPlayerSearch(playerQuery)
              }
            }}
            placeholder="Nombre del jugador"
            className="min-w-0 flex-1 rounded-[5px] border border-[var(--ax-line-strong)] bg-[var(--ax-surface-raised)] px-3 py-3 text-[var(--ax-text)] outline-none focus:border-[var(--ax-accent)]"
          />
          <button
            type="button"
            onClick={() => setPlayerSearch(playerQuery)}
            className="inline-flex items-center justify-center gap-2 rounded-[5px] bg-[var(--ax-accent)] px-4 py-3 font-bold text-[var(--ax-on-accent)]"
          >
            <Search size={16} />
            Buscar
          </button>
        </div>
      </label>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {filteredPlayers.map((player) => {
          const checked = selectedPlayerIds.includes(player.player_id)
          const disabled = !checked && selectedCount >= rule.max_players
          const shirtNumber = playerShirtNumbers[player.player_id] ?? ''
          return (
            <label
              key={player.player_id}
              className={`flex items-center gap-3 rounded-[5px] border px-3 py-3 text-sm ${
                checked ? 'border-[var(--ax-accent-line)] bg-[var(--ax-accent-soft)]' : 'border-[var(--ax-line)]'
              } ${disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
            >
              <input type="checkbox" checked={checked} disabled={disabled} onChange={() => togglePlayer(player.player_id)} className="accent-[var(--ax-accent)]" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{player.full_name}</span>
                <span className="mt-1 block text-xs text-[var(--ax-muted)]">
                  Plantilla: #{player.shirt_number ?? '--'} · {player.position || 'Posición pendiente'}
                </span>
              </span>
              {checked && (
                <input
                  type="number"
                  min="0"
                  max="99"
                  value={shirtNumber}
                  onChange={(event) => updateShirtNumber(player.player_id, event.target.value)}
                  onClick={(event) => event.stopPropagation()}
                  aria-label={`Número de camiseta de ${player.full_name}`}
                  placeholder="#"
                  className={[
                    'w-20 rounded-[5px] border border-[var(--ax-line-strong)] bg-[var(--ax-surface-raised)] px-2 py-2 text-center',
                    'text-[var(--ax-text)] outline-none focus:border-[var(--ax-accent)]',
                  ].join(' ')}
                />
              )}{' '}
              {checked && <Check size={16} className="text-[var(--ax-accent-text)]" />}
            </label>
          )
        })}
        {!filteredPlayers.length && <p className="text-sm text-[var(--ax-muted)]">No hay jugadores añadidos a este equipo en la división seleccionada.</p>}
      </div>
    </div>
  )
}
