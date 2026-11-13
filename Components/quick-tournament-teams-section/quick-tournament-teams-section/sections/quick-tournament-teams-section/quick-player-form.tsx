import { Search } from 'lucide-react'
import { StyledSelect } from '../../../../styled-select'
import type { QuicktournamentteamssectionVm } from '../../_hooks/use-quick-tournament-teams-section-state'

const inputClass = 'mt-2 w-full rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface)] px-3.5 py-2.5 text-[var(--ax-text)] outline-none focus:border-[var(--ax-accent-text)]'
const tabClass = (active: boolean) =>
  `rounded-[8px] px-3 py-2 text-[13px] font-bold transition ${active ? 'bg-[var(--ax-accent)] text-[var(--ax-bg)]' : 'border border-[var(--ax-line)] text-[var(--ax-text)] hover:bg-[var(--ax-hover)]'}`
const primaryButton = 'rounded-[10px] bg-[var(--ax-accent)] px-4 py-2.5 text-[13px] font-bold text-[var(--ax-bg)] transition hover:opacity-90'
const ghostButton = 'rounded-[8px] border border-[var(--ax-line)] px-3 py-2 text-[13px] font-bold text-[var(--ax-text)] transition hover:bg-[var(--ax-hover)]'
const confirmButton = 'rounded-[8px] bg-[var(--ax-accent)] px-3 py-2 text-[13px] font-bold text-[var(--ax-bg)] transition hover:opacity-90'

// Alta de un jugador en un equipo: nuevo (temporal) o existente, con confirmación en línea.
export function QuickPlayerForm({ vm }: { vm: QuicktournamentteamssectionVm }) {
  const {
    playerMode, setPlayerMode, playerQuery, setPlayerQuery, playerId, setPlayerId, playerName, setPlayerName,
    playerNumber, setPlayerNumber, playerPosition, setPlayerPosition, pendingPlayerAction, filteredPlayers,
    positionOptions, resetPlayerForm, submitNewPlayer, confirmNewPlayer, submitExistingPlayer,
    confirmExistingPlayer
  } = vm
  return (
    <div className="mt-4 rounded-[10px] border border-[var(--ax-accent-line)] bg-[var(--ax-surface-raised)] p-4">
      <div className="flex gap-2">
        <button type="button" onClick={() => setPlayerMode('new')} className={tabClass(playerMode === 'new')}>
          Jugador nuevo
        </button>
        <button type="button" onClick={() => setPlayerMode('existing')} className={tabClass(playerMode === 'existing')}>
          Jugador existente
        </button>
      </div>

      {playerMode === 'new' ? (
        <form onSubmit={submitNewPlayer} className="mt-4 grid gap-3 sm:grid-cols-3">
          <label className="block sm:col-span-3">
            <p className="text-[13px] font-bold text-[var(--ax-text)]">Nombre completo</p>
            <input required value={playerName} onChange={(event) => setPlayerName(event.target.value)} className={inputClass} />
          </label>
          <label className="block">
            <p className="text-[13px] font-bold text-[var(--ax-text)]">Número</p>
            <input type="number" min="0" max="99" value={playerNumber} onChange={(event) => setPlayerNumber(event.target.value)} className={inputClass} />
          </label>
          <StyledSelect
            label="Posición"
            value={playerPosition}
            onChange={setPlayerPosition}
            options={[{ value: '', label: 'Seleccionar posición' }, ...positionOptions.map((position) => ({ value: position, label: position }))]}
            required
            className="sm:col-span-2"
          />
          <button type="submit" className={`${primaryButton} sm:col-span-3`}>
            Crear jugador temporal
          </button>
          {pendingPlayerAction === 'new' && (
            <div className="flex items-center justify-end gap-2 sm:col-span-3">
              <span className="mr-auto text-[13px] text-[var(--ax-muted)]">¿Confirmar creación del jugador?</span>
              <button type="button" onClick={resetPlayerForm} className={ghostButton}>
                Cancelar
              </button>
              <button type="button" onClick={confirmNewPlayer} className={confirmButton}>
                Confirmar
              </button>
            </div>
          )}
        </form>
      ) : (
        <form onSubmit={submitExistingPlayer} className="mt-4">
          <label className="block">
            <p className="text-[13px] font-bold text-[var(--ax-text)]">Buscar jugador registrado</p>
            <div className="relative mt-2">
              <Search size={16} className="pointer-events-none absolute left-3 top-3.5 text-[var(--ax-muted)]" />
              <input
                required
                value={playerQuery}
                onChange={(event) => {
                  setPlayerQuery(event.target.value)
                  setPlayerId('')
                }}
                placeholder="Nombre del jugador"
                className="w-full rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface)] py-3 pl-10 pr-3 text-[var(--ax-text)] outline-none focus:border-[var(--ax-accent-text)]"
              />
            </div>
          </label>
          {playerQuery && (
            <div className="mt-2 max-h-48 overflow-y-auto rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface)]">
              {filteredPlayers.map((player) => (
                <button
                  key={player.id}
                  type="button"
                  onClick={() => {
                    setPlayerId(player.id)
                    setPlayerQuery(player.full_name)
                  }}
                  className="block w-full cursor-pointer px-3.5 py-2.5 text-left text-sm text-[var(--ax-text)] transition-[background-color] hover:bg-[var(--ax-hover)]"
                >
                  {player.full_name}
                  <span className="ml-2 text-xs text-[var(--ax-muted)]">{player.position || 'Jugador'}</span>
                </button>
              ))}
            </div>
          )}
          <button type="submit" disabled={!playerId} className={`mt-3 ${primaryButton} disabled:opacity-50`}>
            Agregar jugador registrado
          </button>
          {pendingPlayerAction === 'existing' && (
            <div className="mt-3 flex items-center justify-end gap-2">
              <span className="mr-auto text-[13px] text-[var(--ax-muted)]">¿Confirmar incorporación del jugador?</span>
              <button type="button" onClick={resetPlayerForm} className={ghostButton}>
                Cancelar
              </button>
              <button type="button" onClick={confirmExistingPlayer} className={confirmButton}>
                Confirmar
              </button>
            </div>
          )}
        </form>
      )}
    </div>
  )
}
