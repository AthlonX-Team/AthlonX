'use client'

import { Check, FileDown, Pencil, Trash2 } from 'lucide-react';
import { axBtnDanger, axBtnGhost, axBtnOutline, axBtnPrimary, axField } from './ax-classes';
import { normalizeFixtureRecesses } from '../_lib/fixture-helpers/schedule-order';
import { Match, Tournament, TournamentTeam } from '../_lib/types';
import { createFixtureDerived } from '../_actions/fixture-list-derived';
import { createFixtureRecessActions } from '../_actions/fixture-match-actions';
import { createFixtureDateActions } from '../_actions/fixture-date-actions';
import { createFixturePrint } from '../_actions/fixture-print';
import { useFixtureListState } from '../_hooks/use-fixture-list-state';


export function FixtureListSection({ tournament, teams, dates, matches }: { tournament: Tournament; teams: TournamentTeam[]; dates: number[]; matches: Match[] }) {
  const estado = useFixtureListState({ tournament, teams, dates, matches })
  const { fixtureRecords, setFixtureRecords, canManage, setCanManage, editingDate, setEditingDate, draftDates, setDraftDates, draftTimes, setDraftTimes, draftCourts, setDraftCourts, courtsCount, setCourtsCount, draftPairs, setDraftPairs, draftRecesses, setDraftRecesses, deletedMatchIds, setDeletedMatchIds, addingDate, setAddingDate, newMatch, setNewMatch, message, setMessage, printTarget, setPrintTarget, activeDate, setActiveDate, fixtureDateNumbers } = estado

  const r0 = createFixtureDerived({ ...estado })
  const r1 = createFixtureRecessActions({ ...estado, ...r0 })
  const r2 = createFixtureDateActions({ ...estado, ...r0, ...r1 })
  const r3 = createFixturePrint({ ...estado, ...r0, ...r1, ...r2 })
  const todo = { ...estado, ...r0, ...r1, ...r2, ...r3 }
  const { addRecess, deleteDate, deleteMatch, fixtureGroups, printFixture, removeRecess, saveDate, saveNewMatch, shownDate, startAddingMatch, teamLogo } = todo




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
