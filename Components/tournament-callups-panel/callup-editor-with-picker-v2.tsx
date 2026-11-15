'use client'

import { RotateCcw, UserPlus, Users } from 'lucide-react'
import { useState } from 'react'
import { PlayerRoleIcon } from '../player-role-icon'
import { CallupEditorV2Props } from './types'
import { formatDeadline } from './utils'
import { CallupInactivePlayer } from './callup-inactive-player'
import { CallupPlayerPicker } from './callup-player-picker'
import { CallupEditorHeader } from './callup-editor-header'
import { CallupSaveBar } from './callup-save-bar'
import { CallupSelectedChips } from './callup-selected-chips'

export function CallupEditorWithPickerV2({
  selectedTeam,
  selectedFixture,
  eligiblePlayers,
  selectedPlayerIds,
  setSelectedPlayerIds,
  playerShirtNumbers,
  setPlayerShirtNumbers,
  inactivePlayerId,
  setInactivePlayerId,
  selectedCallup,
  deadline,
  rule,
  canEditSelection,
  canMarkInactive,
  isOwner,
  saving,
  onSaveDraft,
  onSubmit,
  onMarkInactive,
  onReopen,
  allowSubmit,
  onBeginEdit,
  onPrint,
}: CallupEditorV2Props) {
  const [showPlayerPicker, setShowPlayerPicker] = useState(false)

  if (!selectedTeam || !selectedFixture)
    return (
      <div className="rounded-[5px] border border-dashed border-[var(--ax-line-strong)] p-6 text-sm text-[var(--ax-muted)]">
        Selecciona una fecha y una división para gestionar su lista.
      </div>
    )

  const selectedPlayers = eligiblePlayers.filter((player) => selectedPlayerIds.includes(player.player_id))
  const isSubmitted = selectedCallup?.status === 'submitted'
  const canSelectInactivePlayer = canMarkInactive || (selectedCallup?.status === 'reopened' && canEditSelection)

  function togglePlayer(playerId: string) {
    const checked = selectedPlayerIds.includes(playerId)
    if (checked) {
      setSelectedPlayerIds(selectedPlayerIds.filter((id) => id !== playerId))
      const nextNumbers = { ...playerShirtNumbers }
      delete nextNumbers[playerId]
      setPlayerShirtNumbers(nextNumbers)
      return
    }
    setSelectedPlayerIds([...selectedPlayerIds, playerId])
  }

  function updateShirtNumber(playerId: string, value: string) {
    if (value !== '' && (!/^\d{1,2}$/.test(value) || Number(value) > 99)) return
    setPlayerShirtNumbers({ ...playerShirtNumbers, [playerId]: value })
  }

  return (
    <div className="space-y-5">
      <CallupEditorHeader selectedTeam={selectedTeam} selectedFixture={selectedFixture} selectedCallup={selectedCallup} onPrint={onPrint} />
      {deadline && (
        <p
          className={[
            'rounded-[5px] border p-3 text-sm',
            canEditSelection
              ? 'border-[var(--ax-accent-line)] bg-[var(--ax-accent-soft)] text-[var(--ax-text-secondary)]'
              : 'border-[var(--ax-danger-line)] bg-[var(--ax-danger-soft)] text-[var(--ax-danger-text)]',
          ].join(' ')}
        >
          {canEditSelection ? `Puedes editar hasta ${formatDeadline(deadline)}.` : `Lista bloqueada desde ${formatDeadline(deadline)}.`}
        </p>
      )}
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--ax-muted)]">Jugadores de la jornada</p>
          <p className={`mt-1 text-2xl font-bold ${selectedPlayers.length >= 5 ? 'text-[var(--ax-accent-text)]' : 'text-[var(--ax-text)]'}`}>
            {selectedPlayers.length} / {rule.max_players}
          </p>
          <p className="mt-1 text-xs text-[var(--ax-muted)]">Mínimo para enviar: 5</p>
        </div>
        <div className="flex items-center gap-3">
          <PlayerRoleIcon position="Portero" />
          <PlayerRoleIcon position="Jugador" />
          <Users className="text-[var(--ax-accent-text)]" size={25} />
        </div>
      </div>
      {isSubmitted && !canEditSelection && (
        <button
          type="button"
          onClick={onBeginEdit}
          className="inline-flex cursor-pointer items-center gap-2 rounded-[5px] border border-[var(--ax-accent)] px-4 py-3 text-sm font-bold text-[var(--ax-accent-text)]"
        >
          <RotateCcw size={16} />
          Editar lista enviada
        </button>
      )}
      {canEditSelection && (
        <button
          type="button"
          onClick={() => setShowPlayerPicker((current) => !current)}
          className="inline-flex cursor-pointer items-center gap-2 rounded-[5px] bg-[var(--ax-accent)] px-4 py-3 text-sm font-bold text-[var(--ax-on-accent)]"
        >
          <UserPlus size={16} />
          {showPlayerPicker ? 'Ocultar jugadores' : 'Añadir jugador'}
        </button>
      )}
      {showPlayerPicker && canEditSelection && (
        <CallupPlayerPicker
          eligiblePlayers={eligiblePlayers}
          selectedPlayerIds={selectedPlayerIds}
          playerShirtNumbers={playerShirtNumbers}
          rule={rule}
          selectedCount={selectedPlayers.length}
          togglePlayer={togglePlayer}
          updateShirtNumber={updateShirtNumber}
        />
      )}
      {selectedPlayers.length > 0 && (
        <CallupSelectedChips selectedPlayers={selectedPlayers} playerShirtNumbers={playerShirtNumbers} canEditSelection={canEditSelection} togglePlayer={togglePlayer} />
      )}
      {!eligiblePlayers.length && <p className="text-sm text-[var(--ax-muted)]">No hay jugadores añadidos a este equipo en la división seleccionada.</p>}
      <CallupSaveBar
        canEditSelection={canEditSelection}
        isSubmitted={isSubmitted}
        saving={saving}
        allowSubmit={allowSubmit}
        selectedCount={selectedPlayers.length}
        onSaveDraft={onSaveDraft}
        onSubmit={onSubmit}
      />
      {selectedCallup && selectedPlayers.length === rule.max_players && (
        <CallupInactivePlayer
          selectedPlayers={selectedPlayers}
          inactivePlayerId={inactivePlayerId}
          setInactivePlayerId={setInactivePlayerId}
          canSelectInactivePlayer={canSelectInactivePlayer}
          locked={selectedCallup.status === 'locked'}
          saving={saving}
          onMarkInactive={onMarkInactive}
        />
      )}
      {isOwner && selectedCallup && (selectedCallup.status === 'locked' || (deadline && new Date(deadline).getTime() <= Date.now())) && (
        <button
          type="button"
          onClick={onReopen}
          disabled={saving}
          className={[
            'inline-flex cursor-pointer items-center gap-2 rounded-[5px] border border-[var(--ax-card-yellow-line)] px-4',
            'py-3 text-sm font-bold text-[var(--ax-warning-text)] disabled:opacity-50',
          ].join(' ')}
        >
          <RotateCcw size={16} />
          Reabrir convocatoria
        </button>
      )}
    </div>
  )
}
