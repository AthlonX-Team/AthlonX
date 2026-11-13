import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { EmptyState } from '../../../_components/empty-state'
import { SectionTitle } from '../../../_components/section-title'
import { TournamentCard } from './tournament-card'
import { TournamentFilter } from './types'
import { filterLabels } from './utils'
import type { PageVm } from '../_hooks/page-vm'

// Equipos afiliados (tres al azar) y torneos publicados, con su filtro de estado.
export function OrgPageTeams({ vm }: { vm: PageVm }) {
  const { teams, featuredTeams } = vm
  if (teams.length === 0) return null
  return (
    <section className="space-y-6">
      <SectionTitle title="Equipos afiliados" action={teams.length > 3 ? `Ver los ${teams.length} equipos →` : `${teams.length} equipos`} />
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {featuredTeams.map((team) => (
          <Link
            key={team.id}
            href={`/equipos/${team.id}`}
            className="group flex flex-col gap-5 rounded-[24px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-7 transition hover:-translate-y-0.5 hover:border-[var(--ax-accent-text)]/60"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-[16px] bg-[var(--ax-surface-raised)] text-[var(--ax-accent-text)]">
                {team.logo_url ? (
                  <img src={team.logo_url} alt={team.name} className="h-full w-full object-cover" />
                ) : (
                  <span className="font-display text-2xl font-bold">{team.name.slice(0, 2).toUpperCase()}</span>
                )}
              </div>
              <div className="min-w-0">
                <h3 className="font-display text-3xl font-bold uppercase leading-tight">{team.name}</h3>
                <div className="text-sm text-[var(--ax-muted)]">
                  {team.discipline_name && <p>{team.discipline_name}</p>}
                  {team.city && <p>{team.city}</p>}
                </div>
              </div>
            </div>
            <span className="mt-auto inline-flex items-center gap-2 text-sm font-semibold text-[var(--ax-accent-text)]">
              Ver equipo
              <ArrowUpRight size={16} />
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}

export function OrgPageTournaments({ vm }: { vm: PageVm }) {
  const { tournaments, tournamentFilter, setTournamentFilter, visibleTournaments } = vm
  if (tournaments.length === 0) return null
  return (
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
              tournamentFilter === filter
                ? 'bg-[var(--ax-accent)] text-[var(--ax-on-accent)]'
                : 'border border-[var(--ax-line)] text-[var(--ax-text)] hover:border-[var(--ax-accent-text)]',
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
        <EmptyState>No hay torneos publicados con este filtro.</EmptyState>
      )}
    </section>
  )
}
