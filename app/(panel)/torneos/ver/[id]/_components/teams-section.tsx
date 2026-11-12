'use client'

import { CalendarDays, ChevronDown, Search, Users, X } from 'lucide-react';
import { useState } from 'react';
import { StyledSelect } from '../../../../../../Components/styled-select'
import { supabase } from '../../../../../../lib/supabase'
import { formatTournamentFixtureDateLabel } from './summary-section';
import { normalizeDivisionName } from '../_lib/tournament-utils';
import { Division, RosterEntry, TeamSummary, TournamentFixtureCallup, TournamentFixtureCallupPlayer, TournamentFixtureDate, TournamentTeam } from '../_lib/types';

export function TeamsSection({ teams, rosters, fixtureDates, divisions: allDivisions, availableTeams, maxTeams, callups, callupPlayers, canManage, editMode, onAddTeam, onRemoveTeam }: { teams: TournamentTeam[]; rosters: RosterEntry[]; dates: number[]; fixtureDates: TournamentFixtureDate[]; divisions: Division[]; availableTeams: TeamSummary[]; maxTeams?: number | null; callups: TournamentFixtureCallup[]; callupPlayers: TournamentFixtureCallupPlayer[]; canManage: boolean; editMode: boolean; currentUserId: string; onAddTeam: (teamId: string, divisionId: string) => void; onRemoveTeam: (team: TournamentTeam) => void; onNumberRequest: (request: { teamId: string; playerId: string; playerName: string; currentNumber: number | null }) => void }) {
  const [expandedTeams, setExpandedTeams] = useState<string[]>([])
  const [showAdd, setShowAdd] = useState(false)
  const [showRemove, setShowRemove] = useState(false)
  const [selectedTeamIds, setSelectedTeamIds] = useState<string[]>([])
  const [selectedDivisionIds, setSelectedDivisionIds] = useState<Record<string, string>>({})
  const [teamQuery, setTeamQuery] = useState('')
  const filteredTeams = availableTeams.filter((team) => !selectedTeamIds.includes(team.id) && `${team.name} ${team.handle || ''} ${team.athlonx_code || ''}`.toLowerCase().includes(teamQuery.toLowerCase()))
  const hasTeamCapacity = !maxTeams || teams.length < maxTeams
  function getCompatibleDivisions(team: TeamSummary) {
    return team.divisionNames?.length ? allDivisions.filter((division) => team.divisionNames?.some((name) => normalizeDivisionName(name) === normalizeDivisionName(division.name))) : allDivisions
  }
  const groupedTeams = teams.map((team) => ({ ...team, divisions: [team.division_name] }))
  return <div className="pt-6"><div className="flex flex-col gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-[#b4ff45]">Participantes</p><h2 className="mt-2 font-display text-3xl uppercase">Equipos y plantillas</h2><p className="mt-2 text-sm text-slate-400">Despliega un equipo y pulsa una fecha para consultar los jugadores convocados de esa jornada.</p></div><div className="flex flex-wrap items-center gap-2"><span className="rounded-[5px] border border-[#31556b] px-3 py-2 text-xs font-bold text-slate-300">{groupedTeams.length} equipos</span>{canManage && editMode && <><button type="button" onClick={() => { setShowAdd(!showAdd); setShowRemove(false) }} className="inline-flex cursor-pointer items-center gap-2 rounded-[5px] bg-[#b4ff45] px-3 py-2 text-xs font-bold text-[#07131e]"><Users size={15} />Invitar equipo</button><button type="button" onClick={() => { setShowRemove(!showRemove); setShowAdd(false) }} className="inline-flex cursor-pointer items-center gap-2 rounded-[5px] border border-[#ff7d88]/50 px-3 py-2 text-xs font-bold text-[#ff9ca5]"><X size={15} />Expulsar</button></>}</div></div>{canManage && editMode && showAdd && <form onSubmit={(event) => { event.preventDefault(); selectedTeamIds.forEach((teamId) => onAddTeam(teamId, selectedDivisionIds[teamId] || '')); setSelectedTeamIds([]); setSelectedDivisionIds({}); setTeamQuery(''); setShowAdd(false) }} className="mt-5 grid gap-3 rounded-[5px] border border-[#b4ff45]/30 bg-[#b4ff45]/5 p-4 sm:grid-cols-[1fr_1fr_auto]"><label className="text-sm font-semibold sm:col-span-2">Buscar equipo registrado<div className="relative mt-2"><Search size={17} className="pointer-events-none absolute left-3 top-3.5 text-slate-400" /><input value={teamQuery} onChange={(event) => setTeamQuery(event.target.value)} placeholder="Nombre, @usuario o código AthlonX" className="w-full rounded-[5px] border border-[#31556b] bg-[#0d2232] py-3 pl-10 pr-3 outline-none focus:border-[#b4ff45]" /></div>{teamQuery && <div className="mt-2 max-h-40 overflow-y-auto rounded-[5px] border border-[#31556b] bg-[#0d2232]">{filteredTeams.map((team) => <button key={team.id} type="button" onClick={() => { setSelectedTeamIds((current) => current.includes(team.id) ? current : [...current, team.id]); setSelectedDivisionIds((current) => ({ ...current, [team.id]: getCompatibleDivisions(team)[0]?.id || '' })); setTeamQuery('') }} className={`block w-full cursor-pointer px-3 py-2 text-left text-sm hover:bg-[#b4ff45]/10 ${selectedTeamIds.includes(team.id) ? 'bg-[#b4ff45]/10 text-[#dfffba]' : 'text-slate-200'}`}>{team.name}<span className="ml-2 text-xs text-slate-500">{team.athlonx_code || team.handle || ''}</span></button>)}{!filteredTeams.length && <p className="px-3 py-3 text-sm text-slate-500">No se encontraron equipos.</p>}</div>}</label>{selectedTeamIds.length > 0 && <div className="mt-4 space-y-2">{selectedTeamIds.map((selectedId) => { const team = availableTeams.find((item) => item.id === selectedId); if (!team) return null; const options = getCompatibleDivisions(team); return <div key={selectedId} className="rounded-[5px] border border-[#31556b] bg-[#0d2232] p-3"><div className="flex items-center justify-between gap-3"><span className="font-semibold">{team.name}</span><button type="button" onClick={() => { setSelectedTeamIds((current) => current.filter((id) => id !== selectedId)); setSelectedDivisionIds((current) => { const next = { ...current }; delete next[selectedId]; return next }) }} className="cursor-pointer text-xs font-bold text-[#ff9ca5]">Quitar</button></div><StyledSelect label="División" value={selectedDivisionIds[selectedId] || ''} onChange={(value) => setSelectedDivisionIds((current) => ({ ...current, [selectedId]: value }))} options={[{ value: '', label: 'Seleccionar división' }, ...options.map((division) => ({ value: division.id, label: division.name }))]} required /></div> })}</div>}<button type="submit" disabled={!selectedTeamIds.length || selectedTeamIds.some((selectedId) => !selectedDivisionIds[selectedId])} className="self-end rounded-[5px] bg-[#b4ff45] px-4 py-3 font-bold text-[#07131e] disabled:cursor-not-allowed disabled:opacity-50">Enviar invitación</button></form>}{canManage && editMode && showRemove && <p className="mt-5 rounded-[5px] border border-[#ff7d88]/30 bg-[#ff7d88]/5 p-4 text-sm text-[#ffb0b7]">Selecciona “Expulsar del torneo” en el equipo que deseas retirar.</p>}
    <div className="mt-6 space-y-3">
      {groupedTeams.length ? groupedTeams.map((team) => {
        const teamKey = `${team.id}-${team.division_id}`
        const expanded = expandedTeams.includes(teamKey)
        const teamRoster = rosters.filter((player) => player.team_id === team.id && (!player.division_id || player.division_id === team.division_id || normalizeDivisionName(player.division_name || '') === normalizeDivisionName(team.division_name)))
        return (
          <article key={teamKey} className="rounded-[5px] border border-[#29485d] bg-[#07131e]">
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls={`team-dates-${teamKey}`}
              onClick={() => setExpandedTeams((current) => current.includes(teamKey) ? current.filter((id) => id !== teamKey) : [...current, teamKey])}
              className="flex w-full cursor-pointer items-center gap-3 p-4 text-left sm:p-5"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-[5px] bg-[#b4ff45]/15 font-bold text-[#b4ff45]">
                {team.logo_url ? <img src={team.logo_url} alt="" className="h-full w-full object-cover" /> : team.name.slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{team.name}</p>
                <p className="mt-1 text-xs text-slate-400">{team.divisions.join(' · ')} · {team.athlonx_code || 'Código pendiente'}</p>
              </div>
              <ChevronDown size={18} className={`shrink-0 text-[#b4ff45] transition ${expanded ? 'rotate-180' : ''}`} />
            </button>
            {showRemove && canManage && editMode && (
              <div className="border-t border-white/10 px-4 pb-4 pt-3 sm:px-5">
                <button type="button" onClick={() => onRemoveTeam(team)} className="rounded-[5px] border border-[#ff7d88]/50 px-3 py-2 text-xs font-bold text-[#ffb0b7]">Expulsar del torneo</button>
              </div>
            )}
            {expanded && (
              <div id={`team-dates-${teamKey}`} className="border-t border-white/10 p-4 sm:p-5">
                <TeamFixtureCallupDates team={team} fixtureDates={fixtureDates} callups={callups} callupPlayers={callupPlayers} rosters={teamRoster} canManage={canManage} />
              </div>
            )}
          </article>
        )
      }) : <p className="text-sm text-slate-500">Todavía no hay equipos inscritos.</p>}
    </div>
  </div>
}

export function TeamFixtureCallupDates({ team, fixtureDates, callups, callupPlayers, rosters, canManage }: {
  team: TournamentTeam
  fixtureDates: TournamentFixtureDate[]
  callups: TournamentFixtureCallup[]
  callupPlayers: TournamentFixtureCallupPlayer[]
  rosters: RosterEntry[]
  canManage: boolean
}) {
  const [editingCallupId, setEditingCallupId] = useState<string | null>(null)
  const [shirtDrafts, setShirtDrafts] = useState<Record<string, string>>({})
  const [shirtOverrides, setShirtOverrides] = useState<Record<string, number | null>>({})
  const [saving, setSaving] = useState(false)

  if (!fixtureDates.length) return <p className="text-sm text-slate-400">Todavía no hay fechas generadas para este torneo.</p>

  async function saveShirtNumber(callupId: string, playerId: string) {
    if (!supabase || !canManage) return
    const raw = shirtDrafts[`${callupId}:${playerId}`] ?? ''
    const value = raw === '' ? null : Number(raw)
    if (value !== null && (!Number.isInteger(value) || value < 0 || value > 99)) return window.alert('El número debe estar entre 0 y 99.')
    setSaving(true)
    const { error } = await supabase.rpc('update_tournament_fixture_callup_player_number', { p_callup_id: callupId, p_player_id: playerId, p_shirt_number: value })
    setSaving(false)
    if (error) return window.alert(error.message)
    setShirtOverrides((current) => ({ ...current, [`${callupId}:${playerId}`]: value }))
  }

  async function confirmInactive(callupId: string, playerId: string, playerName: string) {
    if (!supabase || !canManage || !window.confirm(`¿Confirmar a ${playerName} como jugador 13? Esta decisión no se podrá cambiar.`)) return
    setSaving(true)
    const { error } = await supabase.rpc('set_tournament_fixture_callup_non_participant_by_organizer', { p_callup_id: callupId, p_player_id: playerId })
    setSaving(false)
    if (error) return window.alert(error.message)
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
  }

  return (
    <div className="space-y-3">
      {[...fixtureDates].sort((left, right) => left.dateNumber - right.dateNumber).map((fixture) => {
        const callup = callups.find((item) => item.fixture_id === fixture.fixtureId && item.team_id === team.id && item.division_id === team.division_id)
        const players = callup ? callupPlayers.filter((player) => player.callup_id === callup.id && player.state !== 'no_convocado') : []
        const isInactiveConfirmed = Boolean(callupPlayers.find((player) => player.callup_id === callup?.id && player.state === 'no_participante'))
        const editing = editingCallupId === callup?.id

        return (
          <details key={`${team.id}-${team.division_id}-${fixture.fixtureId}`} className="group/fixture overflow-hidden rounded-[5px] border border-[#29485d] bg-[#0b1d2c]">
            <summary className="flex cursor-pointer list-none flex-wrap items-center gap-3 p-4 transition hover:bg-[#b4ff45]/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#b4ff45] [&::-webkit-details-marker]:hidden">
              <CalendarDays size={18} aria-hidden="true" className="shrink-0 text-[#b4ff45]" />
              <span className="min-w-0 flex-1 font-bold text-slate-100">{formatTournamentFixtureDateLabel(fixture)}</span>
              <span className="text-xs text-slate-400">{players.length} convocados</span>
              <ChevronDown size={18} aria-hidden="true" className="shrink-0 text-[#b4ff45] transition group-open/fixture:rotate-180" />
            </summary>
            <div className="border-t border-white/10 p-4">
              {players.length ? (
                <>
                  {canManage && callup && <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-slate-400">El organizador puede editar los números. La decisión del jugador 13 se gestiona por separado.</p><button type="button" onClick={() => setEditingCallupId(editing ? null : callup.id)} className="rounded-[5px] border border-[#b4ff45]/60 px-3 py-2 text-xs font-bold text-[#dfffba]">{editing ? 'Cancelar edición' : 'Editar números'}</button></div>}
                  <ul aria-label={`Convocados de ${team.name}, ${team.division_name}, Fecha ${fixture.dateNumber}`} className="grid gap-2 sm:grid-cols-2">
                  {players.map((callupPlayer) => {
                    const player = rosters.find((item) => item.player_id === callupPlayer.player_id)
                    const playerKey = `${callupPlayer.callup_id}:${callupPlayer.player_id}`
                    const number = shirtOverrides[playerKey] ?? callupPlayer.shirt_number
                    const isInactive = callupPlayer.state === 'no_participante'
                    return (
                      <li key={callupPlayer.player_id} className={`flex items-center justify-between gap-3 rounded-[5px] border px-3 py-2 text-sm ${isInactive ? 'border-red-300/30 bg-red-300/10' : 'border-[#b4ff45]/20 bg-[#b4ff45]/5'}`}>
                        <span className="min-w-0 break-words">{player?.full_name || 'Jugador convocado'}{isInactive && <span className="ml-2 rounded-full border border-red-300/30 px-2 py-0.5 text-[10px] font-bold uppercase text-red-200">No participante</span>}</span>
                        {editing ? <div className="flex items-center gap-2"><input type="number" min="0" max="99" value={shirtDrafts[playerKey] ?? (number === null ? '' : String(number))} onChange={(event) => setShirtDrafts((current) => ({ ...current, [playerKey]: event.target.value }))} className="w-16 rounded-[5px] border border-[#31556b] bg-[#07131e] px-2 py-1 text-center text-xs text-white" /><button type="button" disabled={saving} onClick={() => void saveShirtNumber(callupPlayer.callup_id, callupPlayer.player_id)} className="rounded-[5px] border border-[#b4ff45]/60 px-2 py-1 text-[10px] font-bold text-[#dfffba]">Guardar</button></div> : <span className="shrink-0 text-xs text-slate-400">#{number ?? '--'}</span>}
                      </li>
                    )
                  })}
                  </ul>
                  {canManage && callup && players.length < 13 && <p className="mt-4 rounded-[5px] border border-[#ffb45c]/30 bg-[#ffb45c]/5 p-3 text-xs text-[#ffd09b]">Este equipo no cuenta con los 13 jugadores convocados; no se puede definir un jugador 13.</p>}
                  {canManage && callup && editing && players.length >= 13 && !isInactiveConfirmed && <div className="mt-4 rounded-[5px] border border-[#ffb45c]/30 bg-[#ffb45c]/5 p-3"><p className="text-xs font-bold uppercase tracking-wider text-[#ffd09b]">Jugador 13</p><p className="mt-1 text-xs text-slate-400">Una vez confirmado, esta decisión bloqueará únicamente al jugador 13 y no podrá cambiarse. Los números seguirán siendo editables.</p><div className="mt-3 flex flex-wrap items-center gap-2"><select defaultValue="" className="rounded-[5px] border border-[#31556b] bg-[#07131e] px-3 py-2 text-xs text-slate-200"><option value="">Seleccionar jugador</option>{players.filter((player) => player.state !== 'no_participante').map((player) => <option key={player.player_id} value={player.player_id}>{rosters.find((item) => item.player_id === player.player_id)?.full_name || 'Jugador'}</option>)}</select><button type="button" onClick={(event) => { const select = event.currentTarget.previousElementSibling as HTMLSelectElement | null; if (select?.value) void confirmInactive(callup.id, select.value, select.options[select.selectedIndex]?.text || 'el jugador') }} className="rounded-[5px] bg-[#ffb45c] px-3 py-2 text-xs font-bold text-[#07131e]">Confirmar jugador 13</button></div></div>}
                </>
              ) : (
                <p className="text-sm text-slate-400">{callup ? 'Todavía no hay jugadores convocados en esta lista.' : 'Este equipo todavía no ha enviado la lista para esta fecha.'}</p>
              )}
            </div>
          </details>
        )
      })}
    </div>
  )
}
