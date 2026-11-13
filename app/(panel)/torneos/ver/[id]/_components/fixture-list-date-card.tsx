'use client'

import { Check, Pencil, Trash2 } from 'lucide-react'
import { normalizeFixtureRecesses } from '../_lib/fixture-helpers/schedule-order'
import type { FixtureListVm } from '../_hooks/fixture-list-vm'
import type { Tournament } from '../_lib/types'
import { axBtnDanger, axBtnGhost, axBtnOutline, axBtnPrimary, axField } from './ax-classes'
import { FixtureMatchRow } from './fixture-match-row'
import { FixtureNewMatchPanel } from './fixture-new-match-panel'
import { FixtureRecessPanel } from './fixture-recess-panel'

// Tarjeta de una fecha del fixture (lista de fixtures): encabezado con edición, partidos, alta y recesos.
export function FixtureListDateCard({ vm, tournament, fixture }: { vm: FixtureListVm; tournament: Tournament; fixture: FixtureListVm['fixtureGroups'][number] }) {
  const {
    canManage,
    editingDate,
    setEditingDate,
    draftDates,
    setDraftDates,
    draftPairs,
    setDraftPairs,
    draftTimes,
    setDraftTimes,
    draftRecesses,
    deletedMatchIds,
    setDeletedMatchIds,
    setAddingDate,
    fixtureRecords,
    teams,
    deleteDate,
    deleteMatch,
    saveDate,
    teamLogo,
  } = vm
  const isEditing = editingDate === fixture.date
  const visibleMatches = fixture.matches.filter((match) => !deletedMatchIds.includes(match.id))
  const fixtureRecord = fixtureRecords.find((item) => item.date_number === fixture.date)
  const calendarDate = draftDates[String(fixture.date)] || fixture.matches[0]?.calendar_date || fixtureRecord?.calendar_date || tournament.start_date || ''
  const recesses = draftRecesses[String(fixture.date)] || normalizeFixtureRecesses([], `date-${fixture.date}`)
  return (
    <article className="mt-5 rounded-[20px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-muted)]">Fecha {fixture.date}</p>
          {isEditing ? (
            <input
              type="date"
              value={calendarDate}
              onChange={(event) => setDraftDates((current) => ({ ...current, [String(fixture.date)]: event.target.value }))}
              className={`mt-2 ${axField}`}
            />
          ) : (
            <h3 className="mt-1.5 font-display text-2xl uppercase leading-none tracking-[.02em] text-[var(--ax-text)]">
              {calendarDate
                ? new Date(`${calendarDate}T00:00:00`).toLocaleDateString('es-PA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
                : 'Fecha por definir'}
            </h3>
          )}
          <p className="mt-1.5 text-[13px] text-[var(--ax-muted)]">
            {visibleMatches.length} partido{visibleMatches.length === 1 ? '' : 's'}
          </p>
        </div>
        {canManage && (
          <div className="flex flex-wrap gap-2">
            {!isEditing && (
              <button
                type="button"
                onClick={() => {
                  setEditingDate(fixture.date)
                  setDeletedMatchIds([])
                }}
                className={axBtnOutline}
              >
                <Pencil size={15} />
                Editar
              </button>
            )}
            {isEditing && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setEditingDate(null)
                    setAddingDate(null)
                    setDeletedMatchIds([])
                  }}
                  className={axBtnGhost}
                >
                  Cancelar
                </button>
                <button type="button" onClick={() => void deleteDate(fixture.date)} className={axBtnDanger}>
                  <Trash2 size={15} />
                  Eliminar fecha
                </button>
                <button type="button" onClick={() => void saveDate(fixture.date)} className={axBtnPrimary}>
                  <Check size={15} />
                  Guardar
                </button>
              </>
            )}
          </div>
        )}
      </div>
      <div className="mt-5 divide-y divide-[var(--ax-line)]">
        {visibleMatches.map((match) => (
          <FixtureMatchRow
            key={match.id}
            match={match}
            isEditing={isEditing}
            teams={teams}
            pair={draftPairs[match.id] || { localTeamId: match.local_team_id, visitorTeamId: match.visitor_team_id }}
            setDraftPairs={setDraftPairs}
            time={draftTimes[match.id] || ''}
            setDraftTimes={setDraftTimes}
            onDelete={() => deleteMatch(match.id)}
            teamLogo={teamLogo}
          />
        ))}
      </div>
      {canManage && isEditing && <FixtureNewMatchPanel vm={vm} fixture={fixture} />}
      <FixtureRecessPanel vm={vm} fixture={fixture} isEditing={isEditing} recesses={recesses} />
    </article>
  )
}
