'use client'

import { Check, FileDown, LockKeyhole, RotateCcw, Save, Search, Send, UserPlus, Users, X } from 'lucide-react';
import { useState } from 'react';
import { StyledSelect } from '../styled-select'
import { PlayerRoleIcon } from '../player-role-icon'
import { CallupEditorV2Props } from './types';
import { formatDeadline, statusLabels } from './utils';

export function CallupEditorWithPickerV2({ selectedTeam, selectedFixture, eligiblePlayers, selectedPlayerIds, setSelectedPlayerIds, playerShirtNumbers, setPlayerShirtNumbers, inactivePlayerId, setInactivePlayerId, selectedCallup, deadline, rule, canEditSelection, canMarkInactive, isOwner, saving, onSaveDraft, onSubmit, onMarkInactive, onReopen, allowSubmit, onBeginEdit, onPrint }: CallupEditorV2Props) {
  const [showPlayerPicker, setShowPlayerPicker] = useState(false)
  const [playerQuery, setPlayerQuery] = useState('')
  const [playerSearch, setPlayerSearch] = useState('')

  if (!selectedTeam || !selectedFixture) return <div className="rounded-[5px] border border-dashed border-[#31556b] p-6 text-sm text-slate-400">Selecciona una fecha y una división para gestionar su lista.</div>

  const selectedPlayers = eligiblePlayers.filter((player) => selectedPlayerIds.includes(player.player_id))
  const filteredPlayers = eligiblePlayers.filter((player) => player.full_name.toLowerCase().includes(playerSearch.trim().toLowerCase()))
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

  return <div className="space-y-5">
    <div className="flex flex-col justify-between gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-start">
      <div><p className="text-xs font-bold uppercase tracking-[.18em] text-[#b4ff45]">{selectedTeam.division_name}</p><h3 className="mt-1 text-2xl font-bold">{selectedTeam.name}</h3><p className="mt-1 text-sm capitalize text-slate-400">Fecha {selectedFixture.dateNumber}{selectedFixture.calendarDate ? ` · ${new Intl.DateTimeFormat('es-PA', { dateStyle: 'long' }).format(new Date(`${selectedFixture.calendarDate}T12:00:00`))}` : ''}</p></div>
      <div className="flex flex-wrap gap-2 self-start">
        <span className="inline-flex items-center gap-2 rounded-[5px] border border-[#31556b] px-3 py-2 text-xs font-bold text-slate-300">{selectedCallup ? statusLabels[selectedCallup.status] || selectedCallup.status : 'Pendiente'}</span>
        <button
          type="button"
          onClick={onPrint}
          className="inline-flex cursor-pointer items-center gap-2 rounded-[5px] border border-[#31556b] px-3 py-2 text-xs font-bold text-slate-200 hover:border-[#b4ff45]"
        >
          <FileDown size={15} />PDF
        </button>
      </div>
    </div>
    {deadline && <p className={`rounded-[5px] border p-3 text-sm ${canEditSelection ? 'border-[#b4ff45]/20 bg-[#b4ff45]/5 text-slate-300' : 'border-red-400/20 bg-red-400/5 text-red-200'}`}>{canEditSelection ? `Puedes editar hasta ${formatDeadline(deadline)}.` : `Lista bloqueada desde ${formatDeadline(deadline)}.`}</p>}
    <div className="flex items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wider text-slate-500">Jugadores de la jornada</p><p className={`mt-1 text-2xl font-bold ${selectedPlayers.length >= 5 ? 'text-[#b4ff45]' : 'text-white'}`}>{selectedPlayers.length} / {rule.max_players}</p><p className="mt-1 text-xs text-slate-400">Mínimo para enviar: 5</p></div><div className="flex items-center gap-3"><PlayerRoleIcon position="Portero" /><PlayerRoleIcon position="Jugador" /><Users className="text-[#b4ff45]" size={25} /></div></div>
    {isSubmitted && !canEditSelection && <button type="button" onClick={onBeginEdit} className="inline-flex cursor-pointer items-center gap-2 rounded-[5px] border border-[#b4ff45] px-4 py-3 text-sm font-bold text-[#dfffba]"><RotateCcw size={16} />Editar lista enviada</button>}
    {canEditSelection && <button type="button" onClick={() => setShowPlayerPicker((current) => !current)} className="inline-flex cursor-pointer items-center gap-2 rounded-[5px] bg-[#b4ff45] px-4 py-3 text-sm font-bold text-[#07131e]"><UserPlus size={16} />{showPlayerPicker ? 'Ocultar jugadores' : 'Añadir jugador'}</button>}
    {showPlayerPicker && canEditSelection && <div className="rounded-[5px] border border-[#b4ff45]/30 bg-[#07131e] p-4">
      <label className="block text-sm font-semibold text-slate-200">Buscar jugador<div className="mt-2 flex gap-2"><input value={playerQuery} onChange={(event) => setPlayerQuery(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); setPlayerSearch(playerQuery) } }} placeholder="Nombre del jugador" className="min-w-0 flex-1 rounded-[5px] border border-[#31556b] bg-[#0d2232] px-3 py-3 text-white outline-none focus:border-[#b4ff45]" /><button type="button" onClick={() => setPlayerSearch(playerQuery)} className="inline-flex items-center justify-center gap-2 rounded-[5px] bg-[#b4ff45] px-4 py-3 font-bold text-[#07131e]"><Search size={16} />Buscar</button></div></label>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">{filteredPlayers.map((player) => { const checked = selectedPlayerIds.includes(player.player_id); const disabled = !checked && selectedPlayers.length >= rule.max_players; const shirtNumber = playerShirtNumbers[player.player_id] ?? ''; return <label key={player.player_id} className={`flex items-center gap-3 rounded-[5px] border px-3 py-3 text-sm ${checked ? 'border-[#b4ff45]/50 bg-[#b4ff45]/5' : 'border-white/10'} ${disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}><input type="checkbox" checked={checked} disabled={disabled} onChange={() => togglePlayer(player.player_id)} className="accent-[#b4ff45]" /><span className="min-w-0 flex-1"><span className="block truncate font-semibold">{player.full_name}</span><span className="mt-1 block text-xs text-slate-500">Plantilla: #{player.shirt_number ?? '--'} · {player.position || 'Posición pendiente'}</span></span>{checked && <input type="number" min="0" max="99" value={shirtNumber} onChange={(event) => updateShirtNumber(player.player_id, event.target.value)} onClick={(event) => event.stopPropagation()} aria-label={`Número de camiseta de ${player.full_name}`} placeholder="#" className="w-20 rounded-[5px] border border-[#31556b] bg-[#0d2232] px-2 py-2 text-center text-white outline-none focus:border-[#b4ff45]" />} {checked && <Check size={16} className="text-[#b4ff45]" />}</label> })}{!filteredPlayers.length && <p className="text-sm text-slate-500">No hay jugadores añadidos a este equipo en la división seleccionada.</p>}</div>
    </div>}
    {selectedPlayers.length > 0 && <div><p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">Jugadores añadidos a la lista</p><div className="flex flex-wrap gap-2">{selectedPlayers.map((player) => <button key={player.player_id} type="button" disabled={!canEditSelection} onClick={() => togglePlayer(player.player_id)} className="inline-flex items-center gap-2 rounded-full border border-[#b4ff45]/30 bg-[#b4ff45]/10 px-3 py-1.5 text-xs font-semibold text-[#dfffba] disabled:cursor-default">{player.full_name} #{playerShirtNumbers[player.player_id] || '--'}{canEditSelection && <X size={13} />}</button>)}</div></div>}
    {!eligiblePlayers.length && <p className="text-sm text-slate-500">No hay jugadores añadidos a este equipo en la división seleccionada.</p>}
    {canEditSelection && <div className="flex flex-wrap gap-3"><button type="button" onClick={onSaveDraft} disabled={saving} className="inline-flex cursor-pointer items-center gap-2 rounded-[5px] border border-[#31556b] px-4 py-3 text-sm font-bold text-slate-200 disabled:opacity-50"><Save size={16} />{isSubmitted ? 'Guardar cambios' : 'Guardar lista'}</button>{allowSubmit && <button type="button" onClick={onSubmit} disabled={saving || selectedPlayers.length < 5} className="inline-flex cursor-pointer items-center gap-2 rounded-[5px] bg-[#b4ff45] px-4 py-3 font-bold text-[#07131e] disabled:cursor-not-allowed disabled:opacity-50"><Send size={16} />Enviar lista</button>}{allowSubmit && selectedPlayers.length < 5 && <p className="w-full text-sm text-amber-200">Selecciona al menos 5 jugadores para enviar la lista.</p>}</div>}
    {selectedCallup && selectedPlayers.length === rule.max_players && <div className="rounded-[5px] border border-[#31556b] bg-[#07131e] p-4"><div className="flex items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wider text-slate-500">Jugador 13</p><p className="mt-1 text-sm text-slate-300">Marca quién no participará en esta jornada.</p></div><LockKeyhole className="text-[#b4ff45]" size={19} /></div><div className="mt-3 flex flex-col gap-3 sm:flex-row"><StyledSelect label="Jugador 13" value={inactivePlayerId} onChange={setInactivePlayerId} disabled={!canSelectInactivePlayer || selectedCallup.status === 'locked'} options={[{ value: '', label: 'Seleccionar jugador 13' }, ...selectedPlayers.map((player) => ({ value: player.player_id, label: player.full_name }))]} className="min-w-0 flex-1" /><button type="button" onClick={onMarkInactive} disabled={!inactivePlayerId || saving || !canSelectInactivePlayer || selectedCallup.status === 'locked'} className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-[5px] border border-[#b4ff45] px-4 py-3 text-sm font-bold text-[#dfffba] disabled:cursor-not-allowed disabled:opacity-50"><Check size={16} />Confirmar</button></div></div>}
    {isOwner && selectedCallup && (selectedCallup.status === 'locked' || (deadline && new Date(deadline).getTime() <= Date.now())) && <button type="button" onClick={onReopen} disabled={saving} className="inline-flex cursor-pointer items-center gap-2 rounded-[5px] border border-[#ffb45c]/50 px-4 py-3 text-sm font-bold text-[#ffd09b] disabled:opacity-50"><RotateCcw size={16} />Reabrir convocatoria</button>}
  </div>
}
