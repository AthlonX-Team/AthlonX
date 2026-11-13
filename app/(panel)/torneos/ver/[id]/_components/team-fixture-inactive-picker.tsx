'use client'

import { RosterEntry, TournamentFixtureCallupPlayer } from '../_lib/types'

// Jugador 13: se elige quién no participará en la jornada. La decisión queda confirmada y no se cambia.
export function TeamFixtureInactivePicker({
  players,
  rosters,
  onConfirm,
}: {
  callupId: string
  players: TournamentFixtureCallupPlayer[]
  rosters: RosterEntry[]
  onConfirm: (playerId: string, playerName: string) => void
}) {
  return (
          <div className="mt-4 rounded-[5px] border border-[#ffb45c]/30 bg-[#ffb45c]/5 p-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[#ffd09b]">Jugador 13</p>
            <p className="mt-1 text-xs text-slate-400">
              Una vez confirmado, esta decisión bloqueará únicamente al jugador 13 y no podrá cambiarse. Los números seguirán siendo editables.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <select defaultValue="" className="rounded-[5px] border border-[#31556b] bg-[#07131e] px-3 py-2 text-xs text-slate-200">
                <option value="">Seleccionar jugador</option>
                {players
                  .filter((player) => player.state !== 'no_participante')
                  .map((player) => (
                    <option key={player.player_id} value={player.player_id}>
                      {rosters.find((item) => item.player_id === player.player_id)?.full_name || 'Jugador'}
                    </option>
                  ))}
              </select>
              <button
                type="button"
                onClick={(event) => {
                  const select = event.currentTarget.previousElementSibling as HTMLSelectElement | null
                  if (select?.value) onConfirm(select.value, select.options[select.selectedIndex]?.text || 'el jugador')
                }}
                className="rounded-[5px] bg-[#ffb45c] px-3 py-2 text-xs font-bold text-[#07131e]"
              >
                Confirmar jugador 13
              </button>
            </div>
          </div>
  )
}
