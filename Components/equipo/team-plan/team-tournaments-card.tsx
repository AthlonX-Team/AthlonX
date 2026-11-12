'use client'

import { TeamLimitMeters } from './team-limit-meters';
import { useTeamUsage } from './utils';

export function TeamTournamentsCard({ teamId }: { teamId: string }) {
  const { usage } = useTeamUsage(teamId)
  if (!usage) return null
  const perTournament = usage.limits?.equipos_por_torneo ?? null
  const unlimited = (usage.limits?.torneos_rapidos ?? null) === null
  return (
    <section className="flex flex-col gap-3.5 rounded-2xl border border-[var(--ax-line)] bg-[var(--ax-surface)] p-4 sm:rounded-[20px] sm:p-6">
      <h2 className="font-display text-[26px] uppercase leading-none tracking-[.02em] text-[var(--ax-text)]">Torneos del equipo</h2>
      <TeamLimitMeters usage={usage} keys={[['torneos_rapidos', 'Torneos rápidos activos']]} />
      <p className="text-[13px] text-[var(--ax-muted)]">
        {unlimited ? 'Torneos rápidos y ligas sin límite.' : `${perTournament ? `Hasta ${perTournament} equipos por torneo. ` : ''}Formato liga disponible en tu torneo activo.`}
      </p>
    </section>
  )
}
