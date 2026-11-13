'use client'

import { EmptyState } from '../../../../_components/empty-state'
import { SectionTitle } from '../../../../_components/section-title'
import { TournamentCard } from '../../_components/tournament-card'
import { TournamentFilter } from '../../_components/types'
import { filterLabels } from '../../_components/utils'
import type { PageVm } from '../../_hooks/page-vm'

export function PageBlock3({ vm }: { vm: PageVm }) {
  const { tournaments, tournamentFilter, setTournamentFilter, visibleTournaments } = vm
  return (
    <>
      {tournaments.length > 0 && (
        <section id="torneos" className="space-y-6">
          <SectionTitle title="Torneos y eventos" />
          <div className="flex flex-wrap gap-2">
            {(Object.keys(filterLabels) as TournamentFilter[]).map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setTournamentFilter(filter)}
                className={[
                  'cursor-pointer rounded-full px-4 py-2 text-sm font-semibold transition',
                  tournamentFilter === filter ? 'bg-[var(--ax-accent)] text-[var(--ax-on-accent)]' : 'border border-[var(--ax-line)] text-[var(--ax-text)] hover:border-[var(--ax-accent-text)]',
                ].join(' ')}
              >
                {filterLabels[filter]}
              </button>
            ))}
          </div>
          {visibleTournaments.length ? (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {visibleTournaments.map((tournament) => (
                <TournamentCard key={tournament.id} tournament={tournament} />
              ))}
            </div>
          ) : (
            <EmptyState>No hay torneos con este filtro.</EmptyState>
          )}
        </section>
      )}
      <footer className="flex flex-col gap-2 border-t border-[var(--ax-line)] pt-8 text-sm text-[var(--ax-muted)] sm:flex-row sm:justify-between">
        <span>AthlonX · Perfil público de equipo</span>
        <span>Datos publicados por el equipo</span>
      </footer>
    </>
  )
}
