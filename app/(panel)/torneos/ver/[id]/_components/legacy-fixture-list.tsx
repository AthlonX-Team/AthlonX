'use client'

import { Check, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '../../../../../../lib/supabase'
import { Match, Tournament, TournamentTeam } from '../_lib/types';

export function LegacyFixtureListSection({ tournament, teams, dates, matches }: { tournament: Tournament; teams: TournamentTeam[]; dates: number[]; matches: Match[] }) {
  const [canManage, setCanManage] = useState(false)
  const [editingDate, setEditingDate] = useState<number | null>(null)
  const [draftDates, setDraftDates] = useState<Record<string, string>>({})
  const [draftTimes, setDraftTimes] = useState<Record<string, string>>({})
  const [draftCourts, setDraftCourts] = useState<Record<string, string>>({})
  const [courtsCount, setCourtsCount] = useState(1)
  const [draftPairs, setDraftPairs] = useState<Record<string, { localTeamId: string; visitorTeamId: string }>>({})
  const [deletedMatchIds, setDeletedMatchIds] = useState<string[]>([])
  const [message, setMessage] = useState('')

  useEffect(() => {
    let active = true
    void (async () => {
      const { data: userData } = await supabase.auth.getUser()
      if (!userData.user) return
      const { data: tournamentRow } = await supabase.from('tournaments').select('created_by').eq('id', tournament.id).maybeSingle()
      if (active) setCanManage(tournamentRow?.created_by === userData.user.id)
    })()
    return () => { active = false }
  }, [tournament.id])

  useEffect(() => {
    setDraftDates(Object.fromEntries(dates.map((date) => [String(date), matches.find((match) => match.date_number === date)?.calendar_date || tournament.start_date || ''])))
    setDraftTimes(Object.fromEntries(matches.map((match) => [match.id, match.scheduled_time || ''])))
    setDraftPairs(Object.fromEntries(matches.map((match) => [match.id, { localTeamId: match.local_team_id, visitorTeamId: match.visitor_team_id }])))
  }, [dates.join(','), matches.map((match) => `${match.id}:${match.calendar_date || ''}:${match.scheduled_time || ''}:${match.local_team_id}:${match.visitor_team_id}`).join('|'), tournament.start_date])

  async function saveDate(date: number) {
    const dateMatches = matches.filter((match) => match.date_number === date && !deletedMatchIds.includes(match.id))
    const source = matches.find((match) => match.date_number === date)
    if (!source) return
    setMessage('')
    const occupiedTeams = new Set<string>()
    for (const match of dateMatches) {
      const nextPair = draftPairs[match.id] || { localTeamId: match.local_team_id, visitorTeamId: match.visitor_team_id }
      if (!nextPair.localTeamId || !nextPair.visitorTeamId || nextPair.localTeamId === nextPair.visitorTeamId) return setMessage('Cada enfrentamiento debe tener dos equipos diferentes.')
      if (occupiedTeams.has(nextPair.localTeamId) || occupiedTeams.has(nextPair.visitorTeamId)) return setMessage('Un equipo no puede jugar dos veces en la misma fecha.')
      occupiedTeams.add(nextPair.localTeamId)
      occupiedTeams.add(nextPair.visitorTeamId)
    }
    if (draftDates[String(date)] !== (source.calendar_date || '')) {
      const { error } = await supabase.from('fixtures').update({ calendar_date: draftDates[String(date)] || null }).eq('id', source.fixture_id)
      if (error) return setMessage(error.message)
    }
    for (const match of dateMatches) {
      const nextPair = draftPairs[match.id] || { localTeamId: match.local_team_id, visitorTeamId: match.visitor_team_id }
      const nextTime = draftTimes[match.id] || null
      if (nextTime !== match.scheduled_time || nextPair.localTeamId !== match.local_team_id || nextPair.visitorTeamId !== match.visitor_team_id) {
        const { error } = await supabase.from('matches').update({ scheduled_time: nextTime, local_team_id: nextPair.localTeamId, visitor_team_id: nextPair.visitorTeamId }).eq('id', match.id)
        if (error) return setMessage(error.message)
      }
    }
    if (deletedMatchIds.length) {
      const { error } = await supabase.from('matches').delete().in('id', deletedMatchIds)
      if (error) return setMessage(error.message)
    }
    setMessage(`Fecha ${date} actualizada correctamente.`)
    setDeletedMatchIds([])
    setEditingDate(null)
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
    window.setTimeout(() => window.dispatchEvent(new CustomEvent('athlonx-tournament-updated')), 250)
  }

  async function deleteDate(date: number) {
    if (!window.confirm(`¿Seguro que deseas eliminar la Fecha ${date} completa?`)) return
    const fixtureIds = Array.from(new Set(matches.filter((match) => match.date_number === date).map((match) => match.fixture_id)))
    if (!fixtureIds.length) return
    const { error: matchesError } = await supabase.from('matches').delete().in('fixture_id', fixtureIds)
    if (matchesError) return setMessage(matchesError.message)
    const { error } = await supabase.from('fixtures').delete().in('id', fixtureIds)
    if (error) return setMessage(error.message)
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
  }

  async function deleteMatch(matchId: string) {
    if (!window.confirm('¿Seguro que deseas eliminar este enfrentamiento?')) return
    setDeletedMatchIds((current) => [...current, matchId])
  }

  const fixtureGroups = dates.map((date) => ({ date, matches: matches.filter((match) => match.date_number === date) }))

  return <section className="pt-6 print:hidden"><div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-start"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-[#b4ff45]">Consulta</p><h2 className="mt-2 font-display text-3xl uppercase">Fixtures</h2><p className="mt-2 max-w-2xl text-sm text-slate-400">Edita equipos, horarios y fechas. Los cambios se guardan directamente en Supabase.</p></div></div>{!matches.length && <div className="mt-6 rounded-[5px] border border-dashed border-[#31556b] bg-[#07131e] p-6 text-sm text-slate-400">Todavía no hay fixtures creados.</div>}<div className="mt-6 space-y-5">{fixtureGroups.map((fixture) => { const isEditing = editingDate === fixture.date; const visibleMatches = fixture.matches.filter((match) => !deletedMatchIds.includes(match.id)); const calendarDate = draftDates[String(fixture.date)] || fixture.matches[0]?.calendar_date || tournament.start_date || ''; return <article key={fixture.date} className="rounded-[5px] border border-[#31556b] bg-[#07131e] p-4 sm:p-5"><div className="flex flex-col justify-between gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-start"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-[#b4ff45]">Fecha {fixture.date}</p>{isEditing ? <input type="date" value={calendarDate} onChange={(event) => setDraftDates((current) => ({ ...current, [String(fixture.date)]: event.target.value }))} className="mt-2 rounded-[5px] border border-[#31556b] bg-[#0b1d2c] px-3 py-2 text-sm text-slate-200" /> : <p className="mt-2 text-sm capitalize text-slate-300">{calendarDate ? new Date(`${calendarDate}T00:00:00`).toLocaleDateString('es-PA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : 'Fecha por definir'}</p>}</div>{canManage && <div className="flex flex-wrap gap-2"><button type="button" onClick={() => { setEditingDate(isEditing ? null : fixture.date); setDeletedMatchIds([]) }} className="rounded-[5px] border border-[#b4ff45]/60 px-3 py-2 text-xs font-bold text-[#dfffba]">{isEditing ? 'Cancelar' : 'Editar'}</button>{isEditing && <><button type="button" onClick={() => void saveDate(fixture.date)} className="inline-flex items-center gap-2 rounded-[5px] bg-[#b4ff45] px-3 py-2 text-xs font-bold text-[#07131e]"><Check size={15} />Guardar</button><button type="button" onClick={() => void deleteDate(fixture.date)} className="inline-flex items-center gap-2 rounded-[5px] border border-[#ff7d88]/60 px-3 py-2 text-xs font-bold text-[#ffb0b7]"><Trash2 size={15} />Eliminar fecha</button></>}</div>}</div><div className="mt-3 divide-y divide-white/10">{visibleMatches.map((match) => { const pair = draftPairs[match.id] || { localTeamId: match.local_team_id, visitorTeamId: match.visitor_team_id }; const divisionId = teams.find((team) => team.id === pair.localTeamId)?.division_id || teams.find((team) => team.id === pair.visitorTeamId)?.division_id; const options = teams.filter((team) => team.division_id === divisionId); return <div key={match.id} className="grid gap-3 py-4 sm:grid-cols-[120px_1fr_180px] sm:items-center"><span className="text-xs font-bold uppercase tracking-wide text-slate-500">{match.division_name || 'General'}</span>{isEditing ? <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]"><select value={pair.localTeamId} onChange={(event) => setDraftPairs((current) => ({ ...current, [match.id]: { ...pair, localTeamId: event.target.value } }))} className="rounded-[5px] border border-[#31556b] bg-[#0b1d2c] px-2 py-2 text-sm text-slate-200"><option value="">Local</option>{options.map((team) => <option key={`local-${match.id}-${team.id}`} value={team.id}>{team.name}</option>)}</select><select value={pair.visitorTeamId} onChange={(event) => setDraftPairs((current) => ({ ...current, [match.id]: { ...pair, visitorTeamId: event.target.value } }))} className="rounded-[5px] border border-[#31556b] bg-[#0b1d2c] px-2 py-2 text-sm text-slate-200"><option value="">Visitante</option>{options.filter((team) => team.id !== pair.localTeamId).map((team) => <option key={`visitor-${match.id}-${team.id}`} value={team.id}>{team.name}</option>)}</select><button type="button" onClick={() => void deleteMatch(match.id)} className="rounded-[5px] border border-[#ff7d88]/50 px-2 py-2 text-[#ffb0b7]"><Trash2 size={15} /></button><div className={`grid gap-2 sm:col-span-3 ${courtsCount > 1 ? 'grid-cols-2' : ''}`}><input type="time" value={draftTimes[match.id] || ''} onChange={(event) => setDraftTimes((current) => ({ ...current, [match.id]: event.target.value }))} className="rounded-[5px] border border-[#31556b] bg-[#0b1d2c] px-2 py-2 text-sm text-slate-200" />{courtsCount > 1 && <select aria-label="Cancha" value={draftCourts[match.id] || ''} onChange={(event) => setDraftCourts((current) => ({ ...current, [match.id]: event.target.value }))} className="rounded-[5px] border border-[#31556b] bg-[#0b1d2c] px-2 py-2 text-sm text-slate-200"><option value="">Sin cancha</option>{Array.from({ length: courtsCount }, (_, index) => index + 1).map((court) => <option key={court} value={court}>Cancha {court}</option>)}</select>}</div></div> : <><div className="font-semibold text-slate-100"><span>{match.local_team_name}</span><span className="px-2 text-slate-500">vs.</span><span>{match.visitor_team_name}</span></div><span className="flex items-center gap-2 text-sm text-slate-400 sm:justify-end">{match.scheduled_time ? match.scheduled_time.slice(0, 5) : 'Hora por definir'}{courtsCount > 1 && <span className="rounded-full border border-[#31556b] px-2 py-0.5 text-xs font-semibold text-slate-200">{match.court_number ? `Cancha ${match.court_number}` : 'Sin cancha'}</span>}</span></>}</div> })}</div></article> })}</div>{message && <p role="status" className="mt-4 rounded-[5px] border border-[#b4ff45]/30 bg-[#b4ff45]/10 p-4 text-sm text-[#dfffba]">{message}</p>}</section>
}
