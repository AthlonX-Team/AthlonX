'use client'

import type { FixtureListVm } from '../_hooks/fixture-list-vm'
import { axBtnGhost, axBtnPrimary, axField } from './ax-classes'

// Alta de un enfrentamiento nuevo en una fecha que está en edición: división, equipos y hora.
export function FixtureNewMatchPanel({ vm, fixture }: { vm: FixtureListVm; fixture: FixtureListVm['fixtureGroups'][number] }) {
  const { addingDate, setAddingDate, newMatch, setNewMatch, teams, saveNewMatch, startAddingMatch } = vm
  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[var(--ax-accent-line)] bg-[var(--ax-accent)]/5 p-4">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-accent-text)]">Nuevo enfrentamiento</p>
        <p className="mt-1 text-[13px] text-[var(--ax-muted)]">Añade otro partido a esta fecha.</p>
      </div>
      {addingDate !== fixture.date && (
        <button type="button" onClick={() => startAddingMatch(fixture.date)} className={axBtnPrimary}>
          Añadir enfrentamiento
        </button>
      )}
      {addingDate === fixture.date && (
        <div className="grid w-full gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <select
            value={newMatch.divisionId}
            onChange={(event) => setNewMatch({ divisionId: event.target.value, localTeamId: '', visitorTeamId: '', scheduledTime: newMatch.scheduledTime })}
            className={axField}
          >
            <option value="">División</option>
            {Array.from(new Map(teams.map((team) => [team.division_id, team.division_name])).entries()).map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
          <select
            value={newMatch.localTeamId}
            onChange={(event) => setNewMatch((current) => ({ ...current, localTeamId: event.target.value }))}
            className={axField}
          >
            <option value="">Local</option>
            {teams
              .filter((team) => team.division_id === newMatch.divisionId)
              .map((team) => (
                <option key={`new-local-${team.id}`} value={team.id}>
                  {team.name}
                </option>
              ))}
          </select>
          <select
            value={newMatch.visitorTeamId}
            onChange={(event) => setNewMatch((current) => ({ ...current, visitorTeamId: event.target.value }))}
            className={axField}
          >
            <option value="">Visitante</option>
            {teams
              .filter((team) => team.division_id === newMatch.divisionId && team.id !== newMatch.localTeamId)
              .map((team) => (
                <option key={`new-visitor-${team.id}`} value={team.id}>
                  {team.name}
                </option>
              ))}
          </select>
          <input
            type="time"
            value={newMatch.scheduledTime}
            onChange={(event) => setNewMatch((current) => ({ ...current, scheduledTime: event.target.value }))}
            className={axField}
          />
          <div className="flex gap-2">
            <button type="button" onClick={() => void saveNewMatch(fixture.date)} className={axBtnPrimary}>
              Guardar
            </button>
            <button type="button" onClick={() => setAddingDate(null)} className={axBtnGhost}>
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
