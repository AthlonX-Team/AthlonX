'use client'

import { TeamLimitMeters } from './team-limit-meters'
import { useTeamUsage } from './utils'

export function TeamPlanLimitsCard({ teamId }: { teamId: string }) {
  const { usage } = useTeamUsage(teamId)
  if (!usage) return null
  return (
    <section className="flex flex-col gap-3.5 rounded-2xl border border-[var(--ax-line)] bg-[var(--ax-surface)] p-4 sm:rounded-[20px] sm:p-6">
      <h2 className="font-display text-[26px] uppercase leading-none tracking-[.02em] text-[var(--ax-text)]">Límites del plan</h2>
      <TeamLimitMeters
        usage={usage}
        keys={[
          ['divisiones', 'Divisiones'],
          ['jugadores_division', 'Jugadores por división (máximo)'],
          ['cuerpo_tecnico', 'Cuerpo técnico y directiva'],
        ]}
      />
    </section>
  )
}

// Eventos: torneos rápidos que organiza el equipo.
