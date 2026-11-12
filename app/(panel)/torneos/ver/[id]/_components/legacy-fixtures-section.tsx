'use client'

import { Check, FileDown, Search, Trash2, Wand2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { InfoRow } from './modals-and-shell';
import { AutomaticDivisionConfig, FixtureDateChange, FixtureMatchChange, FixtureNewMatch, FixtureTimeChange, ManualPairing, Tournament, TournamentTeam } from '../_lib/types';

export function LegacyFixturesSection({ tournament, teams, dates, canManage, onGenerate, onSaveChanges, onDeleteFixture }: { tournament: Tournament; teams: TournamentTeam[]; dates: number[]; canManage: boolean; onGenerate: (teamIds: string[], mode: 'automatic' | 'manual', pairings?: ManualPairing[], divisionConfigs?: AutomaticDivisionConfig[]) => void; onSaveChanges: (dateChanges: FixtureDateChange[], timeChanges: FixtureTimeChange[], matchChanges: FixtureMatchChange[], newMatches?: FixtureNewMatch[], deletedMatchIds?: string[]) => void; onDeleteFixture: (dateNumber: number) => Promise<void> }) {
  const [mode, setMode] = useState<'automatic' | 'manual'>('automatic')
  const [query, setQuery] = useState('')
  const [selectedTeamIds, setSelectedTeamIds] = useState<string[]>(Array.from(new Set(teams.map((team) => team.id))))
  const [manualPairings, setManualPairings] = useState<ManualPairing[]>([])
  const [manualDivisionId, setManualDivisionId] = useState(teams[0]?.division_id || '')
  const [localTeamId, setLocalTeamId] = useState('')
  const [visitorTeamId, setVisitorTeamId] = useState('')
  const [matchesPerDivision, setMatchesPerDivision] = useState<Record<string, string>>({})
  const [draftDates, setDraftDates] = useState<Record<string, string>>({})
  const [draftTimes, setDraftTimes] = useState<Record<string, string>>({})
  const [draftPairs, setDraftPairs] = useState<Record<string, { localTeamId: string; visitorTeamId: string }>>({})
  const [editError, setEditError] = useState('')
  const [printTarget, setPrintTarget] = useState<number | 'all' | null>(null)
  const [deleteConfirmationDate, setDeleteConfirmationDate] = useState<number | null>(null)
  const fixtureMatches = tournament.fixtureMatches ?? []
  const divisionRows = Array.from(new Map(teams.map((team) => [team.division_id, { id: team.division_id, name: team.division_name }])).values())
  const datesSignature = dates.join(',')
  const fixtureSignature = fixtureMatches.map((match) => `${match.id}:${match.calendar_date || ''}:${match.scheduled_time || ''}`).join('|')
  const divisionSignature = divisionRows.map((division) => division.id).join('|')

  useEffect(() => {
    setDraftDates(Object.fromEntries(dates.map((date) => [String(date), fixtureMatches.find((match) => match.date_number === date)?.calendar_date || tournament.start_date || ''])))
    setDraftTimes(Object.fromEntries(fixtureMatches.map((match) => [match.id, match.scheduled_time || ''])))
    setDraftPairs(Object.fromEntries(fixtureMatches.map((match) => [match.id, { localTeamId: match.local_team_id, visitorTeamId: match.visitor_team_id }])))
  }, [datesSignature, fixtureSignature, tournament.start_date])

  useEffect(() => {
    setMatchesPerDivision((current) => Object.fromEntries(divisionRows.map((division) => [division.id, current[division.id] ?? String(Math.floor(teams.filter((team) => team.division_id === division.id && selectedTeamIds.includes(team.id)).length / 2))])))
  }, [divisionSignature, selectedTeamIds.join(','), teams.length])

  useEffect(() => {
    const clearPrintTarget = () => setPrintTarget(null)
    window.addEventListener('afterprint', clearPrintTarget)
    return () => window.removeEventListener('afterprint', clearPrintTarget)
  }, [])

  const groupedTeams = teams.reduce<Array<TournamentTeam & { divisions: string[] }>>((groups, team) => { const existing = groups.find((item) => item.id === team.id); if (existing) { if (!existing.divisions.includes(team.division_name)) existing.divisions.push(team.division_name) } else groups.push({ ...team, divisions: [team.division_name] }); return groups }, [])
  const filteredTeams = groupedTeams.filter((team) => `${team.name} ${team.handle || ''} ${team.athlonx_code || ''}`.toLowerCase().includes(query.toLowerCase()))
  const divisionTeams = Array.from(new Map(teams.filter((team) => team.division_id === manualDivisionId && selectedTeamIds.includes(team.id)).map((team) => [team.id, team])).values())
  const fixtureGroups = dates.map((date) => ({ date, matches: fixtureMatches.filter((match) => match.date_number === date), calendarDate: draftDates[String(date)] || '' }))
  const dateChanges = fixtureGroups.flatMap((fixture) => {
    const sourceMatch = fixture.matches[0]
    const sourceDate = sourceMatch?.calendar_date || tournament.start_date || ''
    return sourceMatch?.fixture_id && fixture.calendarDate !== sourceDate ? [{ fixtureId: sourceMatch.fixture_id, calendarDate: fixture.calendarDate || null }] : []
  })
  const timeChanges = fixtureMatches.flatMap((match) => {
    const nextTime = draftTimes[match.id] || ''
    return nextTime !== (match.scheduled_time || '') ? [{ matchId: match.id, scheduledTime: nextTime || null }] : []
  })
  const matchChanges = fixtureMatches.flatMap((match) => {
    const nextPair = draftPairs[match.id] || { localTeamId: match.local_team_id, visitorTeamId: match.visitor_team_id }
    return nextPair.localTeamId !== match.local_team_id || nextPair.visitorTeamId !== match.visitor_team_id ? [{ matchId: match.id, localTeamId: nextPair.localTeamId, visitorTeamId: nextPair.visitorTeamId }] : []
  })
  const hasDraftChanges = dateChanges.length > 0 || timeChanges.length > 0 || matchChanges.length > 0
  const printDates = printTarget === 'all' ? dates : typeof printTarget === 'number' ? [printTarget] : []
  const toggleTeam = (teamId: string) => setSelectedTeamIds((current) => current.includes(teamId) ? current.filter((id) => id !== teamId) : [...current, teamId])
  const addManualPairing = () => { if (!manualDivisionId || !localTeamId || !visitorTeamId || localTeamId === visitorTeamId) return; setManualPairings((current) => [...current, { divisionId: manualDivisionId, localTeamId, visitorTeamId }]); setLocalTeamId(''); setVisitorTeamId('') }
  const automaticConfigs = divisionRows.map((division) => ({ divisionId: division.id, matchesPerDate: Number(matchesPerDivision[division.id] ?? 0) }))
  const canGenerate = mode === 'automatic' ? selectedTeamIds.length >= 2 && automaticConfigs.some((config) => config.matchesPerDate > 0) : manualPairings.length > 0
  const generateFixture = () => {
    setEditError('')
    if (mode === 'automatic') {
      for (const config of automaticConfigs) {
        const selectedDivisionTeams = teams.filter((team) => team.division_id === config.divisionId && selectedTeamIds.includes(team.id))
        const maximumMatches = Math.floor(selectedDivisionTeams.length / 2)
        if (!Number.isInteger(config.matchesPerDate) || config.matchesPerDate < 0 || config.matchesPerDate > maximumMatches) {
          const division = divisionRows.find((item) => item.id === config.divisionId)
          setEditError(`${division?.name || 'La división'} permite entre 0 y ${maximumMatches} partidos con los equipos seleccionados.`)
          return
        }
      }
      if (!automaticConfigs.some((config) => config.matchesPerDate > 0)) {
        setEditError('Configura al menos un partido para generar la fecha.')
        return
      }
    }
    onGenerate(selectedTeamIds, mode, manualPairings, automaticConfigs)
  }
  const saveFixtureChanges = () => {
    setEditError('')
    for (const fixture of fixtureGroups) {
      const usedTeams = new Set<string>()
      for (const match of fixture.matches) {
        const pair = draftPairs[match.id] || { localTeamId: match.local_team_id, visitorTeamId: match.visitor_team_id }
        if (!pair.localTeamId || !pair.visitorTeamId || pair.localTeamId === pair.visitorTeamId) {
          setEditError(`El partido de la Fecha ${fixture.date} debe tener dos equipos diferentes.`)
          return
        }
        if (usedTeams.has(pair.localTeamId) || usedTeams.has(pair.visitorTeamId)) {
          setEditError(`Un equipo no puede jugar dos veces en la Fecha ${fixture.date}.`)
          return
        }
        usedTeams.add(pair.localTeamId)
        usedTeams.add(pair.visitorTeamId)
      }
    }
    onSaveChanges(dateChanges, timeChanges, matchChanges)
  }
  const printFixture = (target: number | 'all') => {
    setPrintTarget(target)
    window.setTimeout(() => window.print(), 0)
  }
  return (
    <>
      <div className="pt-6 print:hidden">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.2em] text-[#b4ff45]">Planificación</p>
            <h2 className="mt-2 font-display text-3xl uppercase">Generador de fixtures</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">Elige si quieres crear los emparejamientos automáticamente o definir cada partido manualmente.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {fixtureMatches.length > 0 && <button type="button" onClick={() => printFixture('all')} className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-[5px] border border-[#31556b] px-4 py-3 text-sm font-bold text-slate-200 hover:border-[#b4ff45]"><FileDown size={17} />Generar PDF</button>}
            {canManage && <button type="button" onClick={generateFixture} disabled={!canGenerate} className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-[5px] bg-[#b4ff45] px-4 py-3 text-sm font-bold text-[#07131e] disabled:cursor-not-allowed disabled:opacity-50"><Wand2 size={17} />Generar fecha</button>}
          </div>
        </div>

        <div className="mt-6 grid gap-2 sm:grid-cols-2">
          <button type="button" onClick={() => setMode('automatic')} className={`rounded-[5px] border px-4 py-3 text-left ${mode === 'automatic' ? 'border-[#b4ff45] bg-[#b4ff45]/10 text-[#dfffba]' : 'border-[#31556b] text-slate-400'}`}><span className="block font-bold">Generación automática</span><span className="mt-1 block text-xs">Empareja equipos consecutivos dentro de cada división.</span></button>
          <button type="button" onClick={() => setMode('manual')} className={`rounded-[5px] border px-4 py-3 text-left ${mode === 'manual' ? 'border-[#b4ff45] bg-[#b4ff45]/10 text-[#dfffba]' : 'border-[#31556b] text-slate-400'}`}><span className="block font-bold">Generación manual</span><span className="mt-1 block text-xs">Define local, visitante y división partido por partido.</span></button>
        </div>

        {mode === 'automatic' && <div className="mt-6 rounded-[5px] border border-[#b4ff45]/30 bg-[#b4ff45]/5 p-4"><div><p className="text-sm font-bold text-[#dfffba]">Partidos por división en esta fecha</p><p className="mt-1 text-xs text-slate-400">Define cuántos enfrentamientos se crearán por división. Cada equipo solo puede jugar una vez en la misma fecha.</p></div><div className="mt-4 grid gap-3 sm:grid-cols-2">{divisionRows.map((division) => { const selectedCount = teams.filter((team) => team.division_id === division.id && selectedTeamIds.includes(team.id)).length; const maximumMatches = Math.floor(selectedCount / 2); return <label key={division.id} className="rounded-[5px] border border-[#31556b] bg-[#07131e] p-3 text-sm font-semibold"><span className="flex items-center justify-between gap-3"><span>{division.name}</span><span className="text-xs font-normal text-slate-500">Máximo: {maximumMatches}</span></span><input type="number" min="0" max={maximumMatches} value={matchesPerDivision[division.id] ?? String(maximumMatches)} onChange={(event) => setMatchesPerDivision((current) => ({ ...current, [division.id]: event.target.value }))} className="mt-2 w-full rounded-[5px] border border-[#31556b] bg-[#0d2232] px-3 py-2 text-white outline-none focus:border-[#b4ff45]" /></label> })}</div></div>}
        {editError && <p role="alert" className="mt-4 rounded-[5px] border border-[#ff7d88]/40 bg-[#ff7d88]/10 p-3 text-sm text-[#ffb0b7]">{editError}</p>}
        {canManage && fixtureMatches.length > 0 && <div className="mt-4 rounded-[5px] border border-[#ff7d88]/20 bg-[#ff7d88]/5 p-4"><p className="text-sm font-bold text-[#ffb0b7]">Gestionar fechas</p><div className="mt-3 flex flex-wrap gap-2">{dates.map((date) => <button key={date} type="button" onClick={() => setDeleteConfirmationDate(date)} className="inline-flex cursor-pointer items-center gap-2 rounded-[5px] border border-[#ff7d88]/60 px-3 py-2 text-sm font-bold text-[#ffb0b7] hover:bg-[#ff7d88]/10"><Trash2 size={15} />Eliminar Fecha {date}</button>)}</div></div>}
        {deleteConfirmationDate !== null && <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#02070c]/80 p-4 backdrop-blur-md" role="dialog" aria-modal="true"><div className="w-full max-w-md rounded-[5px] border border-[#31556b] bg-[#0b1d2c] p-6 text-white shadow-2xl"><p className="text-xs font-bold uppercase tracking-[.2em] text-[#b4ff45]">Eliminar fixture</p><h2 className="mt-2 font-display text-2xl uppercase">¿Seguro que deseas eliminar este fixture?</h2><p className="mt-3 text-sm leading-6 text-slate-400">Se eliminarán los partidos de la Fecha {deleteConfirmationDate}. Esta acción no solicita contraseña.</p><div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"><button type="button" onClick={() => setDeleteConfirmationDate(null)} className="cursor-pointer rounded-[5px] border border-[#31556b] px-4 py-3 font-bold text-slate-300">No, cancelar</button><button type="button" onClick={() => { const target = deleteConfirmationDate; setDeleteConfirmationDate(null); void onDeleteFixture(target) }} className="cursor-pointer rounded-[5px] bg-[#ff7d88] px-4 py-3 font-bold text-[#07131e]">Sí, eliminar</button></div></div></div>}

        <div className="mt-6 grid gap-4 sm:grid-cols-3"><InfoRow label="Fechas generadas" value={String(dates.length)} /><InfoRow label="Equipos seleccionados" value={String(selectedTeamIds.length)} /><InfoRow label="Estado" value={tournament.status === 'finished' ? 'Torneo finalizado' : 'Configuración abierta'} /></div>

        <div className="mt-6 rounded-[5px] border border-[#31556b] bg-[#07131e] p-4">
          <label className="block text-sm font-semibold">Buscar equipos<div className="relative mt-2"><Search size={17} className="pointer-events-none absolute left-3 top-3.5 text-slate-400" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nombre, @usuario o código AthlonX" className="w-full rounded-[5px] border border-[#31556b] bg-[#0d2232] py-3 pl-10 pr-3 outline-none focus:border-[#b4ff45]" /></div></label>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">{filteredTeams.map((team) => <label key={team.id} className={`flex cursor-pointer items-center gap-3 rounded-[5px] border px-3 py-3 text-sm ${selectedTeamIds.includes(team.id) ? 'border-[#b4ff45]/60 bg-[#b4ff45]/10' : 'border-white/10'}`}><input type="checkbox" checked={selectedTeamIds.includes(team.id)} onChange={() => toggleTeam(team.id)} className="accent-[#b4ff45]" /><span className="min-w-0 flex-1 truncate">{team.name}</span><span className="text-xs text-slate-500">{team.divisions.join(' · ')}</span></label>)}{!filteredTeams.length && <p className="text-sm text-slate-500">No se encontraron equipos.</p>}</div>
        </div>

        {mode === 'manual' && <div className="mt-6 rounded-[5px] border border-[#31556b] bg-[#07131e] p-4"><p className="text-sm font-bold text-[#dfffba]">Partidos manuales</p><div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_1fr_auto]"><select value={manualDivisionId} onChange={(event) => { setManualDivisionId(event.target.value); setLocalTeamId(''); setVisitorTeamId('') }} className="rounded-[5px] border border-[#31556b] bg-[#0d2232] px-3 py-3"><option value="">División</option>{Array.from(new Map(teams.map((team) => [team.division_id, team.division_name])).entries()).map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select><select value={localTeamId} onChange={(event) => setLocalTeamId(event.target.value)} className="rounded-[5px] border border-[#31556b] bg-[#0d2232] px-3 py-3"><option value="">Local</option>{divisionTeams.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}</select><select value={visitorTeamId} onChange={(event) => setVisitorTeamId(event.target.value)} className="rounded-[5px] border border-[#31556b] bg-[#0d2232] px-3 py-3"><option value="">Visitante</option>{divisionTeams.filter((team) => team.id !== localTeamId).map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}</select><button type="button" onClick={addManualPairing} className="rounded-[5px] border border-[#b4ff45] px-4 py-3 font-bold text-[#dfffba]">Agregar</button></div><div className="mt-4 space-y-2">{manualPairings.map((pairing, index) => { const local = teams.find((team) => team.id === pairing.localTeamId); const visitor = teams.find((team) => team.id === pairing.visitorTeamId); const division = teams.find((team) => team.division_id === pairing.divisionId)?.division_name || 'División'; return <div key={`${pairing.localTeamId}-${pairing.visitorTeamId}-${index}`} className="flex items-center justify-between rounded-[5px] border border-white/10 px-3 py-2 text-sm"><span>{division}: {local?.name} vs {visitor?.name}</span><button type="button" onClick={() => setManualPairings((current) => current.filter((_, itemIndex) => itemIndex !== index))} className="text-[#ff9ca5]">Quitar</button></div> })}{!manualPairings.length && <p className="text-sm text-slate-500">Agrega al menos un partido manual.</p>}</div></div>}

        {fixtureMatches.length > 0 ? <section className="mt-6 rounded-[5px] border border-[#31556b] bg-[#07131e] p-4 sm:p-5"><div className="flex flex-col justify-between gap-3 border-b border-white/10 pb-4 sm:flex-row sm:items-center"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-[#b4ff45]">Fixture creado</p><h3 className="mt-1 font-display text-2xl uppercase">Calendario de partidos</h3><p className="mt-1 text-sm text-slate-400">Aquí puedes revisar y editar las fechas, horarios y enfrentamientos guardados.</p></div>{canManage && hasDraftChanges && <button type="button" onClick={saveFixtureChanges} className="inline-flex items-center justify-center gap-2 rounded-[5px] bg-[#b4ff45] px-4 py-3 text-sm font-bold text-[#07131e]"><Check size={17} />Guardar cambios</button>}</div><div className="mt-5 space-y-5">{fixtureGroups.map((fixture) => <article key={fixture.date} className="rounded-[5px] border border-[#29485d] bg-[#0b1d2c] p-4"><div className="flex flex-col justify-between gap-3 border-b border-white/10 pb-3 sm:flex-row sm:items-start"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-[#b4ff45]">Fecha {fixture.date}</p>{canManage ? <input type="date" value={fixture.calendarDate} onChange={(event) => setDraftDates((current) => ({ ...current, [String(fixture.date)]: event.target.value }))} className="mt-2 rounded-[5px] border border-[#31556b] bg-[#07131e] px-3 py-2 text-sm text-slate-200 outline-none focus:border-[#b4ff45]" /> : <p className="mt-2 text-sm text-slate-300">{fixture.calendarDate ? new Date(`${fixture.calendarDate}T00:00:00`).toLocaleDateString('es-PA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : 'Fecha por definir'}</p>}</div><button type="button" onClick={() => printFixture(fixture.date)} className="inline-flex items-center justify-center gap-2 rounded-[5px] border border-[#31556b] px-3 py-2 text-xs font-bold text-slate-200 hover:border-[#b4ff45]"><FileDown size={15} />Generar PDF</button></div><div className="mt-3 divide-y divide-white/10">{fixture.matches.map((match) => { const pair = draftPairs[match.id] || { localTeamId: match.local_team_id, visitorTeamId: match.visitor_team_id }; const divisionOptions = Array.from(new Map(teams.filter((team) => team.division_id === teams.find((item) => item.id === match.local_team_id)?.division_id).map((team) => [team.id, team])).values()); return <div key={match.id} className="grid gap-3 py-3 sm:grid-cols-[120px_1fr_140px] sm:items-center"><span className="text-xs font-bold uppercase tracking-wide text-slate-500">{match.division_name || 'General'}</span>{canManage ? <div className="grid gap-2 sm:grid-cols-2"><select value={pair.localTeamId} onChange={(event) => setDraftPairs((current) => ({ ...current, [match.id]: { ...pair, localTeamId: event.target.value } }))} className="rounded-[5px] border border-[#31556b] bg-[#07131e] px-2 py-2 text-sm text-slate-200 outline-none focus:border-[#b4ff45]"><option value="">Local</option>{divisionOptions.map((team) => <option key={`local-${match.id}-${team.id}`} value={team.id}>{team.name}</option>)}</select><select value={pair.visitorTeamId} onChange={(event) => setDraftPairs((current) => ({ ...current, [match.id]: { ...pair, visitorTeamId: event.target.value } }))} className="rounded-[5px] border border-[#31556b] bg-[#07131e] px-2 py-2 text-sm text-slate-200 outline-none focus:border-[#b4ff45]"><option value="">Visitante</option>{divisionOptions.filter((team) => team.id !== pair.localTeamId).map((team) => <option key={`visitor-${match.id}-${team.id}`} value={team.id}>{team.name}</option>)}</select></div> : <div className="font-semibold text-slate-100"><span>{match.local_team_name}</span><span className="px-2 text-slate-500">vs.</span><span>{match.visitor_team_name}</span></div>}{canManage ? <input type="time" value={draftTimes[match.id] ?? ''} onChange={(event) => setDraftTimes((current) => ({ ...current, [match.id]: event.target.value }))} className="rounded-[5px] border border-[#31556b] bg-[#07131e] px-3 py-2 text-sm text-slate-200 outline-none focus:border-[#b4ff45]" /> : <span className="text-sm text-slate-400">{match.scheduled_time ? match.scheduled_time.slice(0, 5) : 'Hora por definir'}</span>}</div> })}</div></article>)}</div></section> : <div className="mt-6 rounded-[5px] border border-dashed border-[#31556b] bg-[#07131e] p-5 text-sm text-slate-400">Todavía no hay fixtures creados. Cuando confirmes la generación, aparecerán aquí automáticamente.</div>}
      </div>

      {printTarget !== null && <section className="hidden min-h-screen bg-white p-10 text-black print:block"><div className="flex items-start justify-between"><img src="/MarcaAthlonX/MarcaNegro.svg" alt="AthlonX" className="h-16 w-48 object-contain object-left" /><img src="/upr.png" alt="Organización" className="h-20 w-36 object-contain object-right" /></div><h1 className="mt-8 text-center font-display text-3xl uppercase">Fixture del torneo</h1><p className="mt-2 text-center text-xl font-bold">{tournament.name}</p>{printDates.map((date) => { const printMatches = fixtureMatches.filter((match) => match.date_number === date); const calendarDate = printMatches[0]?.calendar_date; return <div key={date} className="mt-8 break-inside-avoid"><div className="flex items-baseline justify-between border-b-2 border-slate-800 pb-2"><h2 className="text-xl font-black uppercase">Fecha {date}</h2><p className="text-sm">{calendarDate ? new Date(`${calendarDate}T00:00:00`).toLocaleDateString('es-PA', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Fecha por definir'}</p></div><div className="mt-3 space-y-2">{printMatches.map((match) => <div key={match.id} className="grid grid-cols-[120px_1fr_120px] gap-3 border-b border-slate-300 py-3 text-sm"><span>{match.division_name || 'General'}</span><span className="font-bold">{match.local_team_name} vs. {match.visitor_team_name}</span><span className="text-right">{match.scheduled_time ? match.scheduled_time.slice(0, 5) : 'Hora por definir'}</span></div>)}</div></div>})}</section>}
    </>
  )
}
