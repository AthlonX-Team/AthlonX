import { startOfDay } from '../../../../lib/athlete-calendar'
import Link from 'next/link'
import { upgradeHref } from '../../../organizacion/plan-ui/utils'
import { kindColor, monthLabel, teamChipColor, teamEventTypes, views } from '../utils'
import type { AthleteVm } from '../vm'
import { Select } from '../../../mi-equipo/ui'
import { useMyTeams } from '../../../mi-equipo/use-my-teams'

export function CalendarFilters({ vm }: { vm: AthleteVm }) {
  const { anchor, filter, isMgmt, isOrg, items, moveAnchor, navLabel, orgFlag, plan, setAnchor, setFilter, setView, types, view } = vm
  const { teamFilter, setTeamFilter } = vm
  const { teams } = useMyTeams()
  const teamOptions = [{ value: 'todos', label: 'Todos los equipos' }, ...teams.map((team) => ({ value: team.id, label: team.name }))]
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1">
          {views.map((v) => (
            <button
              key={v.id}
              type="button"
              aria-pressed={view === v.id}
              onClick={() => setView(v.id)}
              className={[
                'h-9 rounded-[9px] px-4 text-[13px] font-medium transition-colors',
                view === v.id ? 'bg-[var(--ax-accent)] text-[var(--ax-on-accent)]' : 'text-[var(--ax-text-secondary)] hover:text-[var(--ax-text)]',
              ].join(' ')}
            >
              {v.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => moveAnchor(-1)}
            aria-label="Anterior"
            className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface)] text-[var(--ax-text)]"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => setAnchor(startOfDay(new Date()))}
            className="h-10 rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface)] px-5 text-sm font-semibold text-[var(--ax-text)]"
          >
            Hoy
          </button>
          <button
            type="button"
            onClick={() => moveAnchor(1)}
            aria-label="Siguiente"
            className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface)] text-[var(--ax-text)]"
          >
            ›
          </button>
          <p className="ml-3 text-lg font-semibold text-[var(--ax-text)]">{view === 'mes' ? monthLabel(anchor) : navLabel()}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {!isMgmt && teams.length > 0 && (
          <div className="w-full sm:w-56">
            <Select label="Equipo" hideLabel value={teamFilter} onChange={setTeamFilter} options={teamOptions} />
          </div>
        )}
        {[
          { id: 'todos', label: 'Todos', color: '#e8eef3' },
          ...(isMgmt
            ? teamEventTypes.map((type) => ({ id: type.id as string, label: type.label, color: teamChipColor[type.id] }))
            : types.map((type) => ({ id: type.id, label: type.label, color: type.color }))),
          { id: 'feriados', label: 'Feriados', color: kindColor.feriado },
          ...(isOrg && orgFlag('vista_equipos') ? [{ id: 'equipos', label: 'Todos los equipos', color: '' }] : []),
        ].map((f) => {
          const on = filter === f.id
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={on}
              onClick={() => setFilter(f.id)}
              className={[
                'inline-flex h-[34px] items-center gap-2 rounded-full border px-4 text-[13px] font-medium text-[var(--ax-text)]',
                on ? 'border-[var(--ax-accent)] bg-[var(--ax-surface-raised)]' : 'border-[var(--ax-line)] bg-[var(--ax-surface)]',
              ].join(' ')}
            >
              {f.color && <span className="h-2 w-2 rounded-full" style={{ background: f.color }} aria-hidden="true" />}
              {f.label}
            </button>
          )
        })}
        {isOrg && plan && !orgFlag('vista_equipos') && (
          <Link href={upgradeHref} className="inline-flex h-[34px] items-center rounded-full bg-[var(--ax-accent-soft)] px-3.5 text-xs font-semibold text-[var(--ax-accent-text)]">
            Todos los equipos · Pro
          </Link>
        )}
      </div>
    </>
  )
}
