'use client'

import { ArrowUpRight, Users } from 'lucide-react'
import Link from 'next/link'
import { TournamentCallupsPanel } from './tournament-callups-panel/tournament-callups-panel/tournament-callups-panel'
import { useTeamTournaments } from './use-team-tournaments'

export type { TournamentWithCallups } from './team-tournaments-types'
export { useTeamTournaments } from './use-team-tournaments'

// Convocatorias del equipo: una tarjeta por torneo activo, con su panel de plantilla por fecha.
export function TeamCallupsPanel({ teamId, teamName }: { teamId: string; teamName: string }) {
  const { tournaments, loading, error } = useTeamTournaments(teamId, teamName)

  return (
    <section className="rounded-3xl border border-[var(--ax-line)] bg-[var(--ax-surface)] p-6 sm:p-8">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.2em] text-[var(--ax-accent-text)]">Competencias del equipo</p>
          <h3 className="mt-2 font-display text-3xl uppercase">Convocatorias</h3>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--ax-muted)]">
            Selecciona la fecha y la división para preparar directamente la plantilla de jugadores de tu equipo.
          </p>
        </div>
        <Users className="text-[var(--ax-accent-text)]" size={25} />
      </div>
      {loading ? (
        <p className="mt-5 text-sm text-[var(--ax-muted)]">Cargando competencias...</p>
      ) : error ? (
        <p className="mt-5 rounded-2xl border border-[var(--ax-danger-line)] bg-[var(--ax-danger-soft)] p-4 text-sm text-[var(--ax-danger-text)]">{error}</p>
      ) : tournaments.length ? (
        <div className="mt-5 space-y-6">
          {tournaments.map((tournament) => (
            <article key={tournament.id} className="rounded-2xl border border-[var(--ax-line-strong)] bg-[var(--ax-surface-sunken)] p-4 sm:p-5">
              <div className="flex flex-col justify-between gap-3 border-b border-[var(--ax-line)] pb-4 sm:flex-row sm:items-center">
                <div>
                  <h4 className="font-bold text-[var(--ax-text)]">{tournament.name}</h4>
                  <p className="mt-1 text-xs uppercase tracking-wider text-[var(--ax-muted)]">
                    {tournament.status} · {teamName}
                  </p>
                </div>
                <Link href={`/torneos/ver/${tournament.id}?tab=convocatorias`} className="inline-flex items-center gap-2 text-sm font-bold text-[var(--ax-accent-text)] hover:text-[var(--ax-text)]">
                  Ver competencia <ArrowUpRight size={16} />
                </Link>
              </div>
              <div className="mt-4">
                <TournamentCallupsPanel
                  tournamentId={tournament.id}
                  divisions={tournament.divisions}
                  teams={tournament.teams}
                  matches={tournament.matches}
                  rosters={tournament.rosters}
                  isOwner={false}
                  managedTeamId={teamId}
                  tournamentStartDate={tournament.start_date}
                />
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="mt-5 rounded-2xl border border-dashed border-[var(--ax-line-strong)] p-4 text-sm text-[var(--ax-muted)]">No hay torneos activos asociados a este equipo.</p>
      )}
    </section>
  )
}
