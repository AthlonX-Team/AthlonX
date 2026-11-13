'use client'

import { RotateCcw, UserPlus, Users, X } from 'lucide-react'
import { useState } from 'react'
import { PlayerRoleIcon } from '../player-role-icon'
import { CallupEditorV2Props } from './types'
import { formatDeadline } from './utils'
import { CallupInactivePlayer } from './callup-inactive-player'
import { CallupPlayerPicker } from './callup-player-picker'
import { CallupEditorHeader } from './callup-editor-header'
import { CallupSaveBar } from './callup-save-bar'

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
      <div className="rounded-[5px] border border-dashed border-[#31556b] p-6 text-sm text-slate-400">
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
        <p className={`rounded-[5px] border p-3 text-sm ${canEditSelection ? 'border-[#b4ff45]/20 bg-[#b4ff45]/5 text-slate-300' : 'border-red-400/20 bg-red-400/5 text-red-200'}`}>
          {canEditSelection ? `Puedes editar hasta ${formatDeadline(deadline)}.` : `Lista bloqueada desde ${formatDeadline(deadline)}.`}
        </p>
      )}
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Jugadores de la jornada</p>
          <p className={`mt-1 text-2xl font-bold ${selectedPlayers.length >= 5 ? 'text-[#b4ff45]' : 'text-white'}`}>
            {selectedPlayers.length} / {rule.max_players}
          </p>
          <p className="mt-1 text-xs text-slate-400">Mínimo para enviar: 5</p>
        </div>
        <div className="flex items-center gap-3">
          <PlayerRoleIcon position="Portero" />
          <PlayerRoleIcon position="Jugador" />
          <Users className="text-[#b4ff45]" size={25} />
        </div>
      </div>
      {isSubmitted && !canEditSelection && (
        <button
          type="button"
          onClick={onBeginEdit}
          className="inline-flex cursor-pointer items-center gap-2 rounded-[5px] border border-[#b4ff45] px-4 py-3 text-sm font-bold text-[#dfffba]"
        >
          <RotateCcw size={16} />
          Editar lista enviada
        </button>
      )}
      {canEditSelection && (
        <button
          type="button"
          onClick={() => setShowPlayerPicker((current) => !current)}
          className="inline-flex cursor-pointer items-center gap-2 rounded-[5px] bg-[#b4ff45] px-4 py-3 text-sm font-bold text-[#07131e]"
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
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">Jugadores añadidos a la lista</p>
          <div className="flex flex-wrap gap-2">
            {selectedPlayers.map((player) => (
              <button
                key={player.player_id}
                type="button"
                disabled={!canEditSelection}
                onClick={() => togglePlayer(player.player_id)}
                className="inline-flex items-center gap-2 rounded-full border border-[#b4ff45]/30 bg-[#b4ff45]/10 px-3 py-1.5 text-xs font-semibold text-[#dfffba] disabled:cursor-default"
              >
                {player.full_name} #{playerShirtNumbers[player.player_id] || '--'}
                {canEditSelection && <X size={13} />}
              </button>
            ))}
          </div>
        </div>
      )}
      {!eligiblePlayers.length && <p className="text-sm text-slate-500">No hay jugadores añadidos a este equipo en la división seleccionada.</p>}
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
          className="inline-flex cursor-pointer items-center gap-2 rounded-[5px] border border-[#ffb45c]/50 px-4 py-3 text-sm font-bold text-[#ffd09b] disabled:opacity-50"
        >
          <RotateCcw size={16} />
          Reabrir convocatoria
        </button>
      )}
    </div>
  )
}
