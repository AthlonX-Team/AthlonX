'use client'

import { Check, FileDown, Pencil, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '../../../../../../lib/supabase'
import { axBtnDanger, axBtnGhost, axBtnOutline, axBtnPrimary, axField } from './ax-classes';
import { normalizeFixtureRecesses } from '../_lib/fixture-helpers';
import { DraftNewFixtureMatch, FixtureRecess, FixtureRecord, Match, Tournament, TournamentTeam } from '../_lib/types';

export function FixtureListSection({ tournament, teams, dates, matches }: { tournament: Tournament; teams: TournamentTeam[]; dates: number[]; matches: Match[] }) {
  const [fixtureRecords, setFixtureRecords] = useState<FixtureRecord[]>([])
  const [canManage, setCanManage] = useState(false)
  const [editingDate, setEditingDate] = useState<number | null>(null)
  const [draftDates, setDraftDates] = useState<Record<string, string>>({})
  const [draftTimes, setDraftTimes] = useState<Record<string, string>>({})
  const [draftCourts, setDraftCourts] = useState<Record<string, string>>({})
  const [courtsCount, setCourtsCount] = useState(1)
  const [draftPairs, setDraftPairs] = useState<Record<string, { localTeamId: string; visitorTeamId: string }>>({})
  const [draftRecesses, setDraftRecesses] = useState<Record<string, FixtureRecess[]>>({})
  const [deletedMatchIds, setDeletedMatchIds] = useState<string[]>([])
  const [addingDate, setAddingDate] = useState<number | null>(null)
  const [newMatch, setNewMatch] = useState<DraftNewFixtureMatch>({ divisionId: '', localTeamId: '', visitorTeamId: '', scheduledTime: '' })
  const [message, setMessage] = useState('')
  const [printTarget, setPrintTarget] = useState<number | null>(null)
  const [activeDate, setActiveDate] = useState<number | null>(null)
  const fixtureDateNumbers = Array.from(new Set([
    ...dates,
    ...fixtureRecords.map((fixture) => fixture.date_number),
  ])).sort((left, right) => left - right)

  useEffect(() => {
    let active = true
    void (async () => {
      if (!supabase) return
      const [{ data: userData }, { data: tournamentRow }, { data: rows }, { data: settings }] = await Promise.all([
        supabase.auth.getUser(),
        supabase.from('tournaments').select('created_by').eq('id', tournament.id).maybeSingle(),
        supabase.from('fixtures').select('id, date_number, calendar_date, recesses').eq('tournament_id', tournament.id).order('date_number'),
        supabase.from('tournament_competition_settings').select('courts_count').eq('tournament_id', tournament.id).maybeSingle(),
      ])
      if (!active) return
      setCanManage(tournamentRow?.created_by === userData.user?.id)
      setFixtureRecords((rows ?? []) as FixtureRecord[])
      setCourtsCount(Math.max(1, Number(settings?.courts_count || 1)))
    })()
    return () => { active = false }
  }, [tournament.id])

  useEffect(() => {
    setDraftDates(Object.fromEntries(fixtureDateNumbers.map((date) => [
      String(date),
      matches.find((match) => match.date_number === date)?.calendar_date
        || fixtureRecords.find((fixture) => fixture.date_number === date)?.calendar_date
        || tournament.start_date
        || '',
    ])))
    setDraftTimes(Object.fromEntries(matches.map((match) => [match.id, match.scheduled_time || ''])))
    setDraftCourts(Object.fromEntries(matches.map((match) => [match.id, String(match.court_number || '')])))
    setDraftPairs(Object.fromEntries(matches.map((match) => [match.id, { localTeamId: match.local_team_id, visitorTeamId: match.visitor_team_id }])))
    setDraftRecesses(Object.fromEntries(fixtureDateNumbers.map((date) => {
      const fixture = fixtureRecords.find((item) => item.date_number === date)
      return [String(date), normalizeFixtureRecesses(fixture?.recesses, fixture?.id || `date-${date}`)]
    })))
  }, [fixtureDateNumbers.join(','), matches.map((match) => `${match.id}:${match.calendar_date || ''}:${match.scheduled_time || ''}:${match.local_team_id}:${match.visitor_team_id}`).join('|'), fixtureRecords.map((fixture) => `${fixture.id}:${fixture.date_number}:${JSON.stringify(fixture.recesses)}`).join('|'), tournament.start_date])

  function addRecess(date: number) {
    setDraftRecesses((current) => ({
      ...current,
      [String(date)]: [...(current[String(date)] || normalizeFixtureRecesses([], `date-${date}`)), { id: `${date}-recess-${Date.now()}`, time: null }],
    }))
  }

  function removeRecess(date: number, recessId: string) {
    setDraftRecesses((current) => {
      const recesses = current[String(date)] || normalizeFixtureRecesses([], `date-${date}`)
      if (recesses.length <= 1) return current
      return { ...current, [String(date)]: recesses.filter((recess) => recess.id !== recessId) }
    })
  }

  function startAddingMatch(date: number) {
    const firstMatch = matches.find((match) => match.date_number === date)
    const firstDivisionId = firstMatch ? teams.find((team) => team.id === firstMatch.local_team_id)?.division_id || '' : ''
    setAddingDate(date)
    setNewMatch({ divisionId: firstDivisionId || teams[0]?.division_id || '', localTeamId: '', visitorTeamId: '', scheduledTime: '' })
    setMessage('')
  }

  async function saveNewMatch(date: number) {
    if (!supabase) return setMessage('Supabase no está disponible.')
    const source = matches.find((match) => match.date_number === date)
    const fixture = fixtureRecords.find((item) => item.date_number === date)
    const fixtureId = fixture?.id || source?.fixture_id
    if (!fixtureId) return setMessage('No se encontró el fixture de esta fecha.')
    if (!newMatch.divisionId || !newMatch.localTeamId || !newMatch.visitorTeamId) return setMessage('Selecciona la división y los dos equipos.')
    if (newMatch.localTeamId === newMatch.visitorTeamId) return setMessage('El equipo local y visitante deben ser diferentes.')
    const localDivisionId = teams.find((team) => team.id === newMatch.localTeamId)?.division_id
    const visitorDivisionId = teams.find((team) => team.id === newMatch.visitorTeamId)?.division_id
    if (localDivisionId !== newMatch.divisionId || visitorDivisionId !== newMatch.divisionId) return setMessage('Los dos equipos deben pertenecer a la división seleccionada.')
    const { data: lastMatch, error: orderError } = await supabase.from('matches').select('fixture_order').eq('fixture_id', fixtureId).order('fixture_order', { ascending: false, nullsFirst: false }).limit(1).maybeSingle()
    if (orderError) return setMessage(orderError.message)
    const nextOrder = typeof lastMatch?.fixture_order === 'number' ? lastMatch.fixture_order + 1 : matches.filter((match) => match.date_number === date).length
    const { error } = await supabase.from('matches').insert({ fixture_id: fixtureId, division_id: newMatch.divisionId, fixture_order: nextOrder, local_team_id: newMatch.localTeamId, visitor_team_id: newMatch.visitorTeamId, scheduled_time: newMatch.scheduledTime || null })
    if (error) return setMessage(error.message)
    setMessage(`Enfrentamiento añadido a la Fecha ${date}.`)
    setAddingDate(null)
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
    window.setTimeout(() => window.dispatchEvent(new CustomEvent('athlonx-tournament-updated')), 250)
  }

  async function saveDate(date: number) {
    if (!supabase) return setMessage('Supabase no está disponible.')
    const dateMatches = matches.filter((match) => match.date_number === date && !deletedMatchIds.includes(match.id))
    const source = matches.find((match) => match.date_number === date)
    const sourceFixture = fixtureRecords.find((fixture) => fixture.date_number === date)
      || (source ? { id: source.fixture_id } : null)
    if (!sourceFixture) return setMessage('No se encontró la fecha para guardar.')
    setMessage('')
    const recesses = draftRecesses[String(date)]?.length ? draftRecesses[String(date)] : normalizeFixtureRecesses([], sourceFixture.id)
    const { error: fixtureError } = await supabase.from('fixtures').update({ calendar_date: draftDates[String(date)] || null, recesses }).eq('id', sourceFixture.id)
    if (fixtureError) return setMessage(fixtureError.message)
    const occupiedSlots = new Set<string>()
    for (const match of dateMatches) {
      const nextPair = draftPairs[match.id] || { localTeamId: match.local_team_id, visitorTeamId: match.visitor_team_id }
      if (!nextPair.localTeamId || !nextPair.visitorTeamId || nextPair.localTeamId === nextPair.visitorTeamId) return setMessage('Cada enfrentamiento debe tener dos equipos diferentes.')
      const nextTime = draftTimes[match.id] || null
      const rawCourt = draftCourts[match.id] || ''
      const nextCourt = rawCourt ? Number(rawCourt) : null
      if (nextCourt !== null && (!Number.isInteger(nextCourt) || nextCourt < 1 || nextCourt > courtsCount)) {
        return setMessage(`La cancha debe estar entre 1 y ${courtsCount}.`)
      }
      const slotKey = `${nextTime || 'sin-hora'}:${nextCourt || 'sin-cancha'}`
      if (nextTime && nextCourt && occupiedSlots.has(slotKey)) {
        return setMessage(`La cancha ${nextCourt} tiene dos partidos a las ${nextTime.slice(0, 5)}.`)
      }
      if (nextTime && nextCourt) occupiedSlots.add(slotKey)
      if (nextTime !== match.scheduled_time || nextCourt !== (match.court_number || null) || nextPair.localTeamId !== match.local_team_id || nextPair.visitorTeamId !== match.visitor_team_id) {
        const { error } = await supabase.from('matches').update({ scheduled_time: nextTime, court_number: nextCourt, local_team_id: nextPair.localTeamId, visitor_team_id: nextPair.visitorTeamId }).eq('id', match.id)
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
    if (!supabase || !window.confirm(`¿Seguro que deseas eliminar la Fecha ${date} completa?`)) return
    // Usa la tabla de fixtures como fuente de verdad, aunque la fecha esté vacía.
    const { data: fixtureRows, error: fixtureLookupError } = await supabase
      .from('fixtures')
      .select('id')
      .eq('tournament_id', tournament.id)
      .eq('date_number', date)
    if (fixtureLookupError) return setMessage(fixtureLookupError.message)
    const fixtureIds = (fixtureRows ?? []).map((fixture) => fixture.id)
    if (!fixtureIds.length) {
      setMessage('No se encontró la fecha seleccionada en Supabase.')
      return
    }
    const { error: matchesError } = await supabase.from('matches').delete().in('fixture_id', fixtureIds)
    if (matchesError) return setMessage(matchesError.message)
    const { error } = await supabase.from('fixtures').delete().in('id', fixtureIds)
    if (error) return setMessage(error.message)
    setMessage(`Fecha ${date} eliminada correctamente.`)
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
  }

  async function deleteMatch(matchId: string) {
    if (!supabase || !window.confirm('¿Seguro que deseas eliminar este enfrentamiento?')) return
    const { error } = await supabase.from('matches').delete().eq('id', matchId)
    if (error) {
      setMessage(error.message)
      return
    }
    setMessage('Enfrentamiento eliminado correctamente.')
    window.dispatchEvent(new CustomEvent('athlonx-tournament-updated'))
    window.setTimeout(() => window.dispatchEvent(new CustomEvent('athlonx-tournament-updated')), 250)
  }

  // Escapa valores dinámicos antes de insertarlos en el documento de impresión.
  function escapePrintValue(value: string) {
    return value.replace(/[&<>"']/g, (character) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;',
    }[character] || character))
  }

  // Genera el fixture en una ventana independiente para excluir el layout del torneo.
  function printFixture(date: number, showListings: boolean) {
    const fixture = fixtureGroups.find((item) => item.date === date)
    if (!fixture) return
    const fixtureRecord = fixtureRecords.find((item) => item.date_number === date)
    const recesses = normalizeFixtureRecesses(
      fixtureRecord?.recesses,
      fixtureRecord?.id || `date-${date}`
    ).filter((recess) => recess.time)
    const divisionGroups = Array.from(new Map(
      fixture.matches.map((match) => [match.division_id, match.division_name || 'General'])
    ).entries())
    const divisionMarkup = showListings ? divisionGroups.map(([divisionId, divisionName]) => {
      const divisionTeams = teams.filter((team) => (
        team.division_id === divisionId &&
        fixture.matches.some((match) => (
          match.local_team_id === team.id || match.visitor_team_id === team.id
        ))
      ))
      const teamMarkup = divisionTeams.map((team) => (
        `<div class="team">${escapePrintValue(team.name)}</div>`
      )).join('')
      return `<div class="division"><h2>${escapePrintValue(divisionName)}</h2>${teamMarkup}</div>`
    }).join('') : ''
    const matchMarkup = fixture.matches.map((match, index) => `<tr>
      <td>Partido ${index + 1}</td>
      <td>${escapePrintValue(match.scheduled_time?.slice(0, 5) || 'Hora por definir')}</td>
      ${courtsCount > 1 ? `<td>${match.court_number ? `Cancha ${match.court_number}` : 'Sin cancha'}</td>` : ''}
      <td>${escapePrintValue(match.division_name || 'General')}</td>
      <td class="bold">${escapePrintValue(match.local_team_name)} vs. ${escapePrintValue(match.visitor_team_name)}</td>
    </tr>`).join('')
    const recessMarkup = recesses.map((recess) => (
      `<p class="recess">RECESO · ${escapePrintValue(recess.time || '')}</p>`
    )).join('')
    const isFootballFixture = tournament.discipline?.code === 'futbol'
    const headerLogoMarkup = isFootballFixture
      ? '<div class="logos football-logo"><img src="/MarcaAthlonX/MarcaNegro.svg" alt="AthlonX" /></div>'
      : '<div class="logos"><img src="/MarcaAthlonX/MarcaNegro.svg" alt="AthlonX" />'
        + '<img src="/upr.png" alt="Organización" /></div>'
    const calendarDate = fixture.matches[0]?.calendar_date
      ? new Date(`${fixture.matches[0].calendar_date}T00:00:00`).toLocaleDateString('es-PA', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
      : 'Fecha por definir'
    const printWindow = window.open('', '_blank', 'width=900,height=1100')
    if (!printWindow) {
      setMessage('Permite las ventanas emergentes para generar el PDF.')
      return
    }
    printWindow.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8" />
      <title>Fixture ${escapePrintValue(tournament.name)}</title>
      <style>
        @page { size: letter; margin: 0; }
        * { box-sizing: border-box; }
        body { margin: 0; background: #fff; color: #111827; font-family: Arial, sans-serif; }
        .page { width: 8.5in; min-height: 11in; padding: 0.42in 0.45in; }
        .logos { display: flex; justify-content: space-between; align-items: flex-start; }
        .football-logo { justify-content: center; }
        .logos img:first-child { width: 1.35in; height: 0.6in; object-fit: contain; object-position: left; }
        .football-logo img:first-child { object-position: center; }
        .logos img:last-child { width: 1.1in; height: 0.6in; object-fit: contain; object-position: right; }
        h1 { margin: 0.32in 0 0.08in; text-align: center; color: #111827; font-size: 22px; font-weight: 900; text-transform: uppercase; }
        .subtitle { margin: 0; text-align: center; color: #111827; font-size: 14px; }
        .divisions { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.16in; margin-top: 0.48in; }
        .division h2 { margin: 0 0 8px; text-align: center; color: #111827; font-size: 11px; font-weight: 900; text-transform: uppercase; }
        .team { border: 1px solid #b8c9dc; padding: 6px 4px; text-align: center; color: #111827; font-size: 12px; }
        .schedule-title { margin: 0.42in 0 0; padding-bottom: 8px; border-bottom: 2px solid #111827; text-align: center; color: #111827; font-size: 11px; font-weight: 900; text-transform: uppercase; }
        table { width: 100%; margin-top: 0.18in; border-collapse: collapse; table-layout: fixed; font-size: 11px; }
        th, td { padding: 7px 6px; border-bottom: 1px solid #b8c9dc; text-align: left; vertical-align: middle; }
        th { border-bottom: 2px solid #111827; color: #111827; font-weight: 900; }
        th:nth-child(1), td:nth-child(1) { width: 18%; }
        th:nth-child(2), td:nth-child(2) { width: 18%; }
        th:nth-child(3), td:nth-child(3) { width: 16%; }
        th:nth-child(4), td:nth-child(4) { width: 16%; }
        .bold { font-weight: 700; }
        .recess { margin: 14px 0 0; text-align: center; color: #111827; font-size: 11px; font-weight: 900; }
        @media print { .page { page-break-inside: avoid; } tr, .division { page-break-inside: avoid; } }
      </style></head><body><main class="page">
      ${headerLogoMarkup}
      <h1>Fixture ${escapePrintValue(tournament.name)}</h1>
      <p class="subtitle">${escapePrintValue(tournament.modality?.name || 'Competencia')} · Fecha ${date} · ${escapePrintValue(calendarDate)}</p>
      ${showListings ? `<div class="divisions">${divisionMarkup}</div>` : ''}
      <h2 class="schedule-title">Cronograma de partidos</h2>
      <table><thead><tr><th>Partido</th><th>Horario</th>${courtsCount > 1 ? '<th>Cancha</th>' : ''}<th>División</th><th>Enfrentamiento</th></tr></thead>
      <tbody>${matchMarkup}</tbody></table>${recessMarkup}</main></body></html>`)
    printWindow.document.close()
    printWindow.focus()
    window.setTimeout(() => {
      printWindow.print()
      printWindow.close()
    }, 400)
  }

  const fixtureGroups = fixtureDateNumbers.map((date) => ({
    date,
    matches: matches.filter((match) => match.date_number === date),
  }))
  // Escudo de cada equipo en las filas de partidos (si lo tiene).
  const teamLogo = (teamId: string | null | undefined) => teams.find((team) => team.id === teamId)?.logo_url ?? null

  const shownDate = activeDate !== null && fixtureDateNumbers.includes(activeDate) ? activeDate : (fixtureDateNumbers[0] ?? null)
  return <>
  <div className="ax-v2 pt-6 print:hidden">
    <div>
      <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-accent-text)]">Consulta</p>
      <h2 className="mt-2 font-display text-3xl uppercase leading-none tracking-[.02em] text-[var(--ax-text)]">Fixtures</h2>
      <p className="mt-2 max-w-2xl text-[13px] leading-6 text-[var(--ax-muted)]">Edita partidos, horarios, fechas y recesos. Los cambios se guardan directamente en Supabase.</p>
    </div>
    {!fixtureDateNumbers.length && <div className="mt-6 rounded-[14px] border border-dashed border-[var(--ax-line-strong)] bg-[var(--ax-surface)] p-6 text-sm text-[var(--ax-muted)]">Todavía no hay fixtures creados.</div>}
    {shownDate !== null && <>
      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">{fixtureDateNumbers.map((date) => <button key={date} type="button" onClick={() => { setActiveDate(date); setEditingDate(null) }} className={`inline-flex h-9 cursor-pointer items-center rounded-[10px] border px-3.5 text-[13px] font-bold transition ${date === shownDate ? 'border-[var(--ax-accent)] bg-[var(--ax-accent)] text-[var(--ax-on-accent)]' : 'border-[var(--ax-line)] bg-[var(--ax-surface)] text-[var(--ax-text-secondary)] hover:border-[var(--ax-accent-line)]'}`}>Fecha {date}</button>)}</div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => printFixture(shownDate, false)} className={axBtnGhost}><FileDown size={15} />PDF sin plantillas</button>
          <button type="button" onClick={() => printFixture(shownDate, true)} className={axBtnGhost}><FileDown size={15} />PDF con plantillas</button>
        </div>
      </div>
      {fixtureGroups.filter((fixture) => fixture.date === shownDate).map((fixture) => {
        const isEditing = editingDate === fixture.date
        const visibleMatches = fixture.matches.filter((match) => !deletedMatchIds.includes(match.id))
        const fixtureRecord = fixtureRecords.find((item) => item.date_number === fixture.date)
        const calendarDate = draftDates[String(fixture.date)]
          || fixture.matches[0]?.calendar_date
          || fixtureRecord?.calendar_date
          || tournament.start_date
          || ''
        const recesses = draftRecesses[String(fixture.date)] || normalizeFixtureRecesses([], `date-${fixture.date}`)
        return <article key={fixture.date} className="mt-5 rounded-[20px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-muted)]">Fecha {fixture.date}</p>
              {isEditing
                ? <input type="date" value={calendarDate} onChange={(event) => setDraftDates((current) => ({ ...current, [String(fixture.date)]: event.target.value }))} className={`mt-2 ${axField}`} />
                : <h3 className="mt-1.5 font-display text-2xl uppercase leading-none tracking-[.02em] text-[var(--ax-text)]">{calendarDate ? new Date(`${calendarDate}T00:00:00`).toLocaleDateString('es-PA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : 'Fecha por definir'}</h3>}
              <p className="mt-1.5 text-[13px] text-[var(--ax-muted)]">{visibleMatches.length} partido{visibleMatches.length === 1 ? '' : 's'}</p>
            </div>
            {canManage && <div className="flex flex-wrap gap-2">
              {!isEditing && <button type="button" onClick={() => { setEditingDate(fixture.date); setDeletedMatchIds([]) }} className={axBtnOutline}><Pencil size={15} />Editar</button>}
              {isEditing && <>
                <button type="button" onClick={() => { setEditingDate(null); setAddingDate(null); setDeletedMatchIds([]) }} className={axBtnGhost}>Cancelar</button>
                <button type="button" onClick={() => void deleteDate(fixture.date)} className={axBtnDanger}><Trash2 size={15} />Eliminar fecha</button>
                <button type="button" onClick={() => void saveDate(fixture.date)} className={axBtnPrimary}><Check size={15} />Guardar</button>
              </>}
            </div>}
          </div>
          <div className="mt-5 divide-y divide-[var(--ax-line)]">{visibleMatches.map((match) => {
            const pair = draftPairs[match.id] || { localTeamId: match.local_team_id, visitorTeamId: match.visitor_team_id }
            const divisionId = teams.find((team) => team.id === pair.localTeamId)?.division_id || teams.find((team) => team.id === pair.visitorTeamId)?.division_id
            const options = teams.filter((team) => team.division_id === divisionId)
            if (isEditing) return <div key={match.id} className="grid gap-3 py-4 sm:grid-cols-[110px_1fr] sm:items-start">
              <span className="pt-2 text-[11px] font-bold uppercase tracking-[.08em] text-[var(--ax-muted)]">{match.division_name || 'General'}</span>
              <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
                <select value={pair.localTeamId} onChange={(event) => setDraftPairs((current) => ({ ...current, [match.id]: { ...pair, localTeamId: event.target.value } }))} className={axField}><option value="">Local</option>{options.map((team) => <option key={`local-${match.id}-${team.id}`} value={team.id}>{team.name}</option>)}</select>
                <select value={pair.visitorTeamId} onChange={(event) => setDraftPairs((current) => ({ ...current, [match.id]: { ...pair, visitorTeamId: event.target.value } }))} className={axField}><option value="">Visitante</option>{options.filter((team) => team.id !== pair.localTeamId).map((team) => <option key={`visitor-${match.id}-${team.id}`} value={team.id}>{team.name}</option>)}</select>
                <button type="button" onClick={() => deleteMatch(match.id)} className="inline-flex h-10 items-center justify-center rounded-[10px] border border-[var(--ax-danger-line)] px-3 text-[var(--ax-danger-text)]" title="Eliminar enfrentamiento"><Trash2 size={15} /></button>
                <input type="time" value={draftTimes[match.id] || ''} onChange={(event) => setDraftTimes((current) => ({ ...current, [match.id]: event.target.value }))} className={`${axField} sm:col-span-3`} />
              </div>
            </div>
            return <div key={match.id} className="grid items-center gap-3 py-3 sm:grid-cols-[96px_170px_1fr_56px_1fr]">
              <div>
                <p className="text-sm font-semibold text-[var(--ax-text)]">{match.scheduled_time ? match.scheduled_time.slice(0, 5) : 'Por definir'}</p>
                <p className="text-xs text-[var(--ax-muted)]">{match.court_number ? `Cancha ${match.court_number}` : 'Cancha principal'}</p>
              </div>
              <span className="text-[11px] font-bold uppercase tracking-[.08em] text-[var(--ax-muted)]">{match.division_name || 'General'}</span>
              <div className="flex min-w-0 items-center justify-end gap-2.5">
                <span className="truncate text-sm font-semibold text-[var(--ax-text)]">{match.local_team_name}</span>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] text-xs font-bold text-[var(--ax-text)]">{teamLogo(match.local_team_id) ? <img src={teamLogo(match.local_team_id)!} alt="" className="h-full w-full object-cover" /> : match.local_team_name.slice(0, 2).toUpperCase()}</span>
              </div>
              <span className="flex h-8 items-center justify-center rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] text-[13px] font-medium text-[var(--ax-muted)]">vs</span>
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] text-xs font-bold text-[var(--ax-text)]">{teamLogo(match.visitor_team_id) ? <img src={teamLogo(match.visitor_team_id)!} alt="" className="h-full w-full object-cover" /> : match.visitor_team_name.slice(0, 2).toUpperCase()}</span>
                <span className="truncate text-sm font-semibold text-[var(--ax-text)]">{match.visitor_team_name}</span>
              </div>
            </div>
          })}</div>
          {canManage && isEditing && <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[var(--ax-accent-line)] bg-[var(--ax-accent)]/5 p-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-accent-text)]">Nuevo enfrentamiento</p>
              <p className="mt-1 text-[13px] text-[var(--ax-muted)]">Añade otro partido a esta fecha.</p>
            </div>
            {addingDate !== fixture.date && <button type="button" onClick={() => startAddingMatch(fixture.date)} className={axBtnPrimary}>Añadir enfrentamiento</button>}
            {addingDate === fixture.date && <div className="grid w-full gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <select value={newMatch.divisionId} onChange={(event) => setNewMatch({ divisionId: event.target.value, localTeamId: '', visitorTeamId: '', scheduledTime: newMatch.scheduledTime })} className={axField}><option value="">División</option>{Array.from(new Map(teams.map((team) => [team.division_id, team.division_name])).entries()).map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select>
              <select value={newMatch.localTeamId} onChange={(event) => setNewMatch((current) => ({ ...current, localTeamId: event.target.value }))} className={axField}><option value="">Local</option>{teams.filter((team) => team.division_id === newMatch.divisionId).map((team) => <option key={`new-local-${team.id}`} value={team.id}>{team.name}</option>)}</select>
              <select value={newMatch.visitorTeamId} onChange={(event) => setNewMatch((current) => ({ ...current, visitorTeamId: event.target.value }))} className={axField}><option value="">Visitante</option>{teams.filter((team) => team.division_id === newMatch.divisionId && team.id !== newMatch.localTeamId).map((team) => <option key={`new-visitor-${team.id}`} value={team.id}>{team.name}</option>)}</select>
              <input type="time" value={newMatch.scheduledTime} onChange={(event) => setNewMatch((current) => ({ ...current, scheduledTime: event.target.value }))} className={axField} />
              <div className="flex gap-2"><button type="button" onClick={() => void saveNewMatch(fixture.date)} className={axBtnPrimary}>Guardar</button><button type="button" onClick={() => setAddingDate(null)} className={axBtnGhost}>Cancelar</button></div>
            </div>}
          </div>}
          <div className="mt-5 rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-accent-text)]">Recesos</p>
                <p className="mt-1 text-[13px] text-[var(--ax-muted)]">Define la hora de cada descanso de esta fecha.</p>
              </div>
              {isEditing && <button type="button" onClick={() => addRecess(fixture.date)} className={axBtnOutline}>Añadir receso</button>}
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">{recesses.map((recess, index) => <div key={recess.id} className="flex flex-wrap items-center gap-3 rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface)] px-3.5 py-2.5">
              <span className="min-w-24 text-sm font-semibold text-[var(--ax-text)]">Receso {index + 1}</span>
              {isEditing
                ? <input type="time" value={recess.time || ''} onChange={(event) => setDraftRecesses((current) => ({ ...current, [String(fixture.date)]: recesses.map((item) => item.id === recess.id ? { ...item, time: event.target.value || null } : item) }))} className={axField} />
                : <span className="text-sm text-[var(--ax-muted)]">{recess.time ? recess.time.slice(0, 5) : 'Hora por definir'}</span>}
              {isEditing && index > 0 && <button type="button" onClick={() => removeRecess(fixture.date, recess.id)} className="ml-auto text-xs font-bold text-[var(--ax-danger-text)]">Quitar</button>}
            </div>)}</div>
          </div>
        </article>
      })}
    </>}
    {message && <p role="status" className="mt-4 rounded-[10px] border border-[var(--ax-accent-line)] bg-[var(--ax-accent)]/10 p-4 text-sm text-[var(--ax-accent-text)]">{message}</p>}
  </div>{printTarget !== null && <section className="fixture-print-document hidden bg-white p-8 text-black print:block"><div className="flex items-start justify-between"><img src="/MarcaAthlonX/MarcaNegro.svg" alt="AthlonX" className="h-16 w-48 object-contain object-left" /><img src="/upr.png" alt="Organización" className="h-20 w-36 object-contain object-right" /></div><h1 className="mt-8 text-center font-display text-3xl uppercase">Fixture {tournament.name}</h1>{fixtureGroups.filter((fixture) => fixture.date === printTarget).map((fixture) => { const divisionGroups = Array.from(new Map(fixture.matches.map((match) => [match.division_id, match.division_name || 'General'])).entries()); const fixtureRecord = fixtureRecords.find((item) => item.date_number === fixture.date); const printRecesses = normalizeFixtureRecesses(fixtureRecord?.recesses, fixtureRecord?.id || `date-${fixture.date}`); return <div key={fixture.date} className="mt-8"><p className="text-center text-xl font-bold">{tournament.modality?.name || 'Competencia'} · Fecha {fixture.date}</p><p className="mt-1 text-center text-sm">{fixture.matches[0]?.calendar_date ? new Date(`${fixture.matches[0].calendar_date}T00:00:00`).toLocaleDateString('es-PA', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Fecha por definir'}</p><div className="mt-6 grid grid-cols-3 gap-4">{divisionGroups.map(([divisionId, divisionName]) => { const divisionTeams = teams.filter((team) => team.division_id === divisionId && fixture.matches.some((match) => match.local_team_id === team.id || match.visitor_team_id === team.id)); return <div key={divisionId} className="text-center"><h2 className="text-xs font-black uppercase">{divisionName}</h2><div className="mt-2 border border-slate-300">{divisionTeams.map((team) => <p key={team.id} className="border-b border-slate-300 p-2 text-sm last:border-b-0">{team.name}</p>)}</div></div>})}</div><h2 className="mt-6 border-b-2 border-slate-800 pb-2 text-center text-sm font-black uppercase">Cronograma de partidos</h2><table className="mt-4 w-full border-collapse text-sm"><thead><tr className="border-b-2 border-slate-800 text-left"><th className="p-2">Partido</th><th className="p-2">Horario</th><th className="p-2">División</th><th className="p-2">Enfrentamiento</th></tr></thead><tbody>{fixture.matches.map((match, index) => <tr key={match.id} className="border-b border-slate-300"><td className="p-2">Partido {index + 1}</td><td className="p-2">{match.scheduled_time ? match.scheduled_time.slice(0, 5) : 'Hora por definir'}</td><td className="p-2">{match.division_name || 'General'}</td><td className="p-2 font-bold">{match.local_team_name} vs. {match.visitor_team_name}</td></tr>)}</tbody></table>{printRecesses.filter((recess) => recess.time).map((recess) => <p key={recess.id} className="mt-4 text-center text-sm font-black uppercase">Receso · {recess.time}</p>)}</div>})}</section>}</>
}
