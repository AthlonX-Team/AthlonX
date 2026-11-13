'use client'

import { CalendarDays, ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { supabase } from '../../../../../../lib/supabase'
import { formatTournamentFixtureDateLabel } from './summary-section'
import { TeamFixtureInactivePicker } from './team-fixture-inactive-picker'
import { RosterEntry, TournamentFixtureCallup, TournamentFixtureCallupPlayer, TournamentFixtureDate, TournamentTeam } from '../_lib/types'

// Convocados de un equipo por fecha: lista de jugadores, números de camiseta y jugador 13.
export function TeamFixtureCallupDates({
  team,
  fixtureDates,
  callups,
  callupPlayers,
  rosters,
  canManage,
}: {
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
    const { error } = await supabase.rpc('update_tournament_fixture_callup_player_number', {
      p_callup_id: callupId,
      p_player_id: playerId,
      p_shirt_number: value,
    })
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
      {[...fixtureDates]
        .sort((left, right) => left.dateNumber - right.dateNumber)
        .map((fixture) => {
          const callup = callups.find((item) => item.fixture_id === fixture.fixtureId && item.team_id === team.id && item.division_id === team.division_id)
          const players = callup ? callupPlayers.filter((player) => player.callup_id === callup.id && player.state !== 'no_convocado') : []
          const isInactiveConfirmed = Boolean(callupPlayers.find((player) => player.callup_id === callup?.id && player.state === 'no_participante'))
          const editing = editingCallupId === callup?.id

          return (
            <details
              key={`${team.id}-${team.division_id}-${fixture.fixtureId}`}
              className="group/fixture overflow-hidden rounded-[5px] border border-[#29485d] bg-[#0b1d2c]"
            >
              <summary className={[
                'flex cursor-pointer list-none flex-wrap items-center gap-3 p-4 transition hover:bg-[#b4ff45]/5 focus-visible:outline',
                'focus-visible:outline-2 focus-visible:outline-[#b4ff45] [&::-webkit-details-marker]:hidden',
              ].join(' ')}>
                <CalendarDays size={18} aria-hidden="true" className="shrink-0 text-[#b4ff45]" />
                <span className="min-w-0 flex-1 font-bold text-slate-100">{formatTournamentFixtureDateLabel(fixture)}</span>
                <span className="text-xs text-slate-400">{players.length} convocados</span>
                <ChevronDown size={18} aria-hidden="true" className="shrink-0 text-[#b4ff45] transition group-open/fixture:rotate-180" />
              </summary>
              <div className="border-t border-white/10 p-4">
                {players.length ? (
                  <>
                    {canManage && callup && (
                      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <p className="text-xs text-slate-400">El organizador puede editar los números. La decisión del jugador 13 se gestiona por separado.</p>
                        <button
                          type="button"
                          onClick={() => setEditingCallupId(editing ? null : callup.id)}
                          className="rounded-[5px] border border-[#b4ff45]/60 px-3 py-2 text-xs font-bold text-[#dfffba]"
                        >
                          {editing ? 'Cancelar edición' : 'Editar números'}
                        </button>
                      </div>
                    )}
                    <ul aria-label={`Convocados de ${team.name}, ${team.division_name}, Fecha ${fixture.dateNumber}`} className="grid gap-2 sm:grid-cols-2">
                      {players.map((callupPlayer) => {
                        const player = rosters.find((item) => item.player_id === callupPlayer.player_id)
                        const playerKey = `${callupPlayer.callup_id}:${callupPlayer.player_id}`
                        const number = shirtOverrides[playerKey] ?? callupPlayer.shirt_number
                        const isInactive = callupPlayer.state === 'no_participante'
                        return (
                          <li
                            key={callupPlayer.player_id}
                            className={[
                              'flex items-center justify-between gap-3 rounded-[5px] border px-3 py-2 text-sm',
                              isInactive ? 'border-red-300/30 bg-red-300/10' : 'border-[#b4ff45]/20 bg-[#b4ff45]/5',
                            ].join(' ')}
                          >
                            <span className="min-w-0 break-words">
                              {player?.full_name || 'Jugador convocado'}
                              {isInactive && (
                                <span className="ml-2 rounded-full border border-red-300/30 px-2 py-0.5 text-[10px] font-bold uppercase text-red-200">No participante</span>
                              )}
                            </span>
                            {editing ? (
                              <div className="flex items-center gap-2">
                                <input
                                  type="number"
                                  min="0"
                                  max="99"
                                  value={shirtDrafts[playerKey] ?? (number === null ? '' : String(number))}
                                  onChange={(event) => setShirtDrafts((current) => ({ ...current, [playerKey]: event.target.value }))}
                                  className="w-16 rounded-[5px] border border-[#31556b] bg-[#07131e] px-2 py-1 text-center text-xs text-white"
                                />
                                <button
                                  type="button"
                                  disabled={saving}
                                  onClick={() => void saveShirtNumber(callupPlayer.callup_id, callupPlayer.player_id)}
                                  className="rounded-[5px] border border-[#b4ff45]/60 px-2 py-1 text-[10px] font-bold text-[#dfffba]"
                                >
                                  Guardar
                                </button>
                              </div>
                            ) : (
                              <span className="shrink-0 text-xs text-slate-400">#{number ?? '--'}</span>
                            )}
                          </li>
                        )
                      })}
                    </ul>
                    {canManage && callup && players.length < 13 && (
                      <p className="mt-4 rounded-[5px] border border-[#ffb45c]/30 bg-[#ffb45c]/5 p-3 text-xs text-[#ffd09b]">
                        Este equipo no cuenta con los 13 jugadores convocados; no se puede definir un jugador 13.
                      </p>
                    )}
                    {canManage && callup && editing && players.length >= 13 && !isInactiveConfirmed && (
                      <TeamFixtureInactivePicker
                        callupId={callup.id}
                        players={players}
                        rosters={rosters}
                        onConfirm={(playerId, playerName) => void confirmInactive(callup.id, playerId, playerName)}
                      />
                    )}
                  </>
                ) : (
                  <p className="text-sm text-slate-400">
                    {callup ? 'Todavía no hay jugadores convocados en esta lista.' : 'Este equipo todavía no ha enviado la lista para esta fecha.'}
                  </p>
                )}
              </div>
            </details>
          )
        })}
    </div>
  )
}
