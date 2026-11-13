'use client'

import { Check, LockKeyhole, RotateCcw, Save, Send, Users } from 'lucide-react'
import { StyledSelect } from '../styled-select'
import { Callup, CallupRule, FixtureDate, RosterEntry, TournamentTeam } from './types'
import { formatDeadline, statusLabels } from './utils'

export function CallupEditor({
  selectedTeam,
  selectedFixture,
  eligiblePlayers,
  selectedPlayerIds,
  setSelectedPlayerIds,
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
}: {
  selectedTeam: TournamentTeam | null
  selectedFixture: FixtureDate | null
  eligiblePlayers: RosterEntry[]
  selectedPlayerIds: string[]
  setSelectedPlayerIds: (value: string[]) => void
  inactivePlayerId: string
  setInactivePlayerId: (value: string) => void
  selectedCallup?: Callup
  deadline: string | null
  rule: CallupRule
  canEditSelection: boolean
  canMarkInactive: boolean
  isOwner: boolean
  saving: boolean
  onSaveDraft: () => void
  onSubmit: () => void
  onMarkInactive: () => void
  onReopen: () => void
}) {
  if (!selectedTeam || !selectedFixture)
    return <div className="rounded-[5px] border border-dashed border-[#31556b] p-6 text-sm text-slate-400">Selecciona una fecha y un equipo para gestionar su lista.</div>
  const selectedPlayers = eligiblePlayers.filter((player) => selectedPlayerIds.includes(player.player_id))
  const canSelectInactivePlayer = canMarkInactive || (selectedCallup?.status === 'reopened' && canEditSelection)
  return (
    <div className="rounded-[5px] border border-[#29485d] bg-[#0b1d2c] p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-start">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.18em] text-[#b4ff45]">{selectedTeam.division_name}</p>
          <h3 className="mt-1 text-2xl font-bold">{selectedTeam.name}</h3>
          <p className="mt-1 text-sm capitalize text-slate-400">
            Fecha {selectedFixture.dateNumber}
            {selectedFixture.calendarDate ? ` · ${new Intl.DateTimeFormat('es-PA', { dateStyle: 'long' }).format(new Date(`${selectedFixture.calendarDate}T12:00:00`))}` : ''}
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-[5px] border border-[#31556b] px-3 py-2 text-xs font-bold text-slate-300">
          {selectedCallup ? statusLabels[selectedCallup.status] || selectedCallup.status : 'Pendiente'}
        </span>
      </div>
      {selectedCallup && (
        <p className={`mt-4 rounded-[5px] border p-3 text-sm ${canEditSelection ? 'border-[#b4ff45]/20 bg-[#b4ff45]/5 text-slate-300' : 'border-red-400/20 bg-red-400/5 text-red-200'}`}>
          {canEditSelection ? `Puedes editar hasta ${formatDeadline(selectedCallup.deadline_at)}.` : `Lista bloqueada desde ${formatDeadline(selectedCallup.deadline_at)}.`}
        </p>
      )}
      <div className="mt-5 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Jugadores de la jornada</p>
          <p className={`mt-1 text-2xl font-bold ${selectedPlayers.length === rule.max_players ? 'text-[#b4ff45]' : 'text-white'}`}>
            {selectedPlayers.length} / {rule.max_players}
          </p>
        </div>
        <Users className="text-[#b4ff45]" size={25} />
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {eligiblePlayers.map((player) => {
          const checked = selectedPlayerIds.includes(player.player_id)
          const disabled = !canEditSelection || (!checked && selectedPlayers.length >= rule.max_players)
          return (
            <label
              key={player.player_id}
              className={`flex items-center gap-3 rounded-[5px] border px-3 py-3 text-sm ${checked ? 'border-[#b4ff45]/50 bg-[#b4ff45]/5' : 'border-white/10'} ${disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
            >
              <input
                type="checkbox"
                checked={checked}
                disabled={disabled}
                onChange={() => setSelectedPlayerIds(checked ? selectedPlayerIds.filter((id) => id !== player.player_id) : [...selectedPlayerIds, player.player_id])}
                className="accent-[#b4ff45]"
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{player.full_name}</span>
                <span className="mt-1 block text-xs text-slate-500">
                  #{player.shirt_number ?? '--'} · {player.position || 'Posición pendiente'}
                </span>
              </span>
              {checked && <Check size={16} className="text-[#b4ff45]" />}
            </label>
          )
        })}
        {!eligiblePlayers.length && <p className="text-sm text-slate-500">Este equipo todavía no tiene jugadores en esta división.</p>}
      </div>
      {canEditSelection && (
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onSaveDraft}
            disabled={saving}
            className="inline-flex cursor-pointer items-center gap-2 rounded-[5px] border border-[#31556b] px-4 py-3 text-sm font-bold text-slate-200 disabled:opacity-50"
          >
            <Save size={16} />
            Guardar lista
          </button>
          <button
            type="button"
            onClick={onSubmit}
            disabled={saving || selectedPlayers.length !== rule.max_players}
            className="inline-flex cursor-pointer items-center gap-2 rounded-[5px] bg-[#b4ff45] px-4 py-3 text-sm font-bold text-[#07131e] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send size={16} />
            Enviar convocatoria
          </button>
        </div>
      )}
      {selectedCallup && selectedPlayers.length === rule.max_players && (
        <div className="mt-6 rounded-[5px] border border-[#31556b] bg-[#07131e] p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Jugador 13</p>
              <p className="mt-1 text-sm text-slate-300">Marca quién no participará en esta jornada.</p>
            </div>
            <LockKeyhole className="text-[#b4ff45]" size={19} />
          </div>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <StyledSelect
              label="Jugador 13"
              value={inactivePlayerId}
              onChange={setInactivePlayerId}
              disabled={!canSelectInactivePlayer || selectedCallup.status === 'locked'}
              options={[{ value: '', label: 'Seleccionar jugador 13' }, ...selectedPlayers.map((player) => ({ value: player.player_id, label: player.full_name }))]}
              className="min-w-0 flex-1"
            />
            <button
              type="button"
              onClick={onMarkInactive}
              disabled={!inactivePlayerId || saving || !canSelectInactivePlayer || selectedCallup.status === 'locked'}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-[5px] border border-[#b4ff45] px-4 py-3 text-sm font-bold text-[#dfffba] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Check size={16} />
              Confirmar
            </button>
          </div>
        </div>
      )}
      {isOwner && selectedCallup && (selectedCallup.status === 'locked' || new Date(selectedCallup.deadline_at).getTime() <= Date.now()) && (
        <button
          type="button"
          onClick={onReopen}
          disabled={saving}
          className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-[5px] border border-[#ffb45c]/50 px-4 py-3 text-sm font-bold text-[#ffd09b] disabled:opacity-50"
        >
          <RotateCcw size={16} />
          Reabrir convocatoria
        </button>
      )}
    </div>
  )
}
