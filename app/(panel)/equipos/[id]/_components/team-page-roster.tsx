import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { EmptyState } from '../../../_components/empty-state'
import { SectionTitle } from '../../../_components/section-title'
import { divisionLabel, filterClass, initialsOf } from './utils'
import type { PageVm } from '../_hooks/page-vm'

// Divisiones del equipo y su plantilla, con filtro por división y tarjeta por jugador.
export function TeamPageRoster({ vm }: { vm: PageVm }) {
  const { divisions, fullRoster, uniqueRosterIds, rosterFilter, setRosterFilter, roster } = vm
  return (
    <>
      {divisions.length > 0 && (
        <section className="space-y-6">
          <SectionTitle title="Divisiones" action={`${divisions.length} ${divisions.length === 1 ? 'división' : 'divisiones'}`} />
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {divisions.map((division) => (
              <article key={division.id} className="flex flex-col gap-3 rounded-[24px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-7">
                <h3 className="font-display text-3xl font-bold uppercase leading-tight">{division.name}</h3>
                <p className="text-sm text-[var(--ax-muted)]">
                  {division.players.length} {division.players.length === 1 ? 'jugador' : 'jugadores'}
                </p>
                {division.athlonx_code && <p className="mt-auto text-xs font-semibold tracking-[.1em] text-[var(--ax-accent-text)]">{division.athlonx_code}</p>}
              </article>
            ))}
          </div>
        </section>
      )}
      {/* Plantilla: filtros por división (con su género) y tarjetas que abren el perfil del jugador */}
      {fullRoster.length > 0 && (
        <section className="space-y-6">
          <SectionTitle title="Plantilla" action={`${uniqueRosterIds.size} ${uniqueRosterIds.size === 1 ? 'jugador' : 'jugadores'}`} />
          {divisions.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => setRosterFilter('all')} className={filterClass(rosterFilter === 'all')}>
                Todos
              </button>
              {divisions.map((division) => (
                <button key={division.id} type="button" onClick={() => setRosterFilter(division.id)} className={filterClass(rosterFilter === division.id)}>
                  {divisionLabel(division)}
                </button>
              ))}
            </div>
          )}
          {roster.length ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {roster.map((player) => (
                <Link
                  key={`${player.id}-${player.division_id ?? 'general'}`}
                  href={`/jugadores/${player.id}`}
                  className={[
                    'group flex flex-col gap-4 rounded-[24px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-6 transition',
                    'hover:-translate-y-0.5 hover:border-[var(--ax-accent-text)]/60',
                  ].join(' ')}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className={[
                      'flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-[20px] bg-[var(--ax-surface-raised)]',
                      'font-display text-2xl font-bold text-[var(--ax-accent-text)]',
                    ].join(' ')}>
                      {player.avatar_url ? (
                        <img src={player.avatar_url} alt={`Foto de ${player.full_name}`} className="h-full w-full object-cover" />
                      ) : (
                        initialsOf(player.full_name)
                      )}
                    </div>
                    <span className="font-display text-5xl font-bold leading-none text-[var(--ax-accent-text)]">{player.shirt_number ?? '--'}</span>
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-lg font-semibold">{player.full_name}</p>
                    <p className="text-sm text-[var(--ax-muted)]">{player.position || 'Posición pendiente'}</p>
                  </div>
                  {player.division_name && (
                    <span className="w-fit rounded-full border border-[var(--ax-line)] px-3 py-1 text-xs font-medium text-[var(--ax-text)]">{player.division_name}</span>
                  )}
                  <span className="mt-auto inline-flex items-center gap-2 text-sm font-semibold text-[var(--ax-accent-text)]">
                    Ver jugador
                    <ArrowUpRight size={16} />
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState>No hay jugadores en esta división.</EmptyState>
          )}
        </section>
      )}
    </>
  )
}
