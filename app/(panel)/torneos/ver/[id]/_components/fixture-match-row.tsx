'use client'

import { Trash2 } from 'lucide-react'
import type { FixtureListVm } from '../_hooks/fixture-list-vm'
import { cx } from '../../../../../../Components/mi-equipo/ui'
import { axField } from './ax-classes'

type FixtureMatch = FixtureListVm['fixtureGroups'][number]['matches'][number]
type Pair = { localTeamId: string; visitorTeamId: string }

// Fila de un partido de la fecha: en modo lectura muestra horario y enfrentamiento; en edición, equipos y hora.
export function FixtureMatchRow({
  match,
  isEditing,
  teams,
  pair,
  setDraftPairs,
  time,
  setDraftTimes,
  onDelete,
  teamLogo,
}: {
  match: FixtureMatch
  isEditing: boolean
  teams: FixtureListVm['teams']
  pair: Pair
  setDraftPairs: FixtureListVm['setDraftPairs']
  time: string
  setDraftTimes: FixtureListVm['setDraftTimes']
  onDelete: () => void
  teamLogo: FixtureListVm['teamLogo']
}) {
  if (isEditing) {
    const divisionId = teams.find((team) => team.id === pair.localTeamId)?.division_id || teams.find((team) => team.id === pair.visitorTeamId)?.division_id
    const options = teams.filter((team) => team.division_id === divisionId)
    return (
      <div className="grid gap-3 py-4 sm:grid-cols-[110px_1fr] sm:items-start">
        <span className="pt-2 text-[11px] font-bold uppercase tracking-[.08em] text-[var(--ax-muted)]">{match.division_name || 'General'}</span>
        <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
          <select
            value={pair.localTeamId}
            onChange={(event) => setDraftPairs((current) => ({ ...current, [match.id]: { ...pair, localTeamId: event.target.value } }))}
            className={axField}
          >
            <option value="">Local</option>
            {options.map((team) => (
              <option key={`local-${match.id}-${team.id}`} value={team.id}>
                {team.name}
              </option>
            ))}
          </select>
          <select
            value={pair.visitorTeamId}
            onChange={(event) => setDraftPairs((current) => ({ ...current, [match.id]: { ...pair, visitorTeamId: event.target.value } }))}
            className={axField}
          >
            <option value="">Visitante</option>
            {options
              .filter((team) => team.id !== pair.localTeamId)
              .map((team) => (
                <option key={`visitor-${match.id}-${team.id}`} value={team.id}>
                  {team.name}
                </option>
              ))}
          </select>
          <button
            type="button"
            onClick={onDelete}
            className="inline-flex h-10 items-center justify-center rounded-[10px] border border-[var(--ax-danger-line)] px-3 text-[var(--ax-danger-text)]"
            title="Eliminar enfrentamiento"
          >
            <Trash2 size={15} />
          </button>
          <input
            type="time"
            value={time}
            onChange={(event) => setDraftTimes((current) => ({ ...current, [match.id]: event.target.value }))}
            className={`${axField} sm:col-span-3`}
          />
        </div>
      </div>
    )
  }
  return (
    <div className="grid items-center gap-3 py-3 sm:grid-cols-[96px_170px_1fr_56px_1fr]">
      <div>
        <p className="text-sm font-semibold text-[var(--ax-text)]">{match.scheduled_time ? match.scheduled_time.slice(0, 5) : 'Por definir'}</p>
        <p className="text-xs text-[var(--ax-muted)]">{match.court_number ? `Cancha ${match.court_number}` : 'Cancha principal'}</p>
      </div>
      <span className="text-[11px] font-bold uppercase tracking-[.08em] text-[var(--ax-muted)]">{match.division_name || 'General'}</span>
      <div className="flex min-w-0 items-center justify-end gap-2.5">
        <span className="truncate text-sm font-semibold text-[var(--ax-text)]">{match.local_team_name}</span>
        <span className={cx(
            'flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)]',
            'text-xs font-bold text-[var(--ax-text)]'
          )}>
          {teamLogo(match.local_team_id) ? (
            <img src={teamLogo(match.local_team_id)!} alt="" className="h-full w-full object-cover" />
          ) : (
            match.local_team_name.slice(0, 2).toUpperCase()
          )}
        </span>
      </div>
      <span className="flex h-8 items-center justify-center rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] text-[13px] font-medium text-[var(--ax-muted)]">
        vs
      </span>
      <div className="flex min-w-0 items-center gap-2.5">
        <span className={cx(
            'flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)]',
            'text-xs font-bold text-[var(--ax-text)]'
          )}>
          {teamLogo(match.visitor_team_id) ? (
            <img src={teamLogo(match.visitor_team_id)!} alt="" className="h-full w-full object-cover" />
          ) : (
            match.visitor_team_name.slice(0, 2).toUpperCase()
          )}
        </span>
        <span className="truncate text-sm font-semibold text-[var(--ax-text)]">{match.visitor_team_name}</span>
      </div>
    </div>
  )
}
