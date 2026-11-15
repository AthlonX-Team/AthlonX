'use client'

import { ReactNode, useState } from 'react'
import { useMyTeams } from '../mi-equipo/use-my-teams'
import { Select } from '../mi-equipo/ui'
import { useTeamById } from '../equipo/team-plan/utils'
import { TeamStatsView } from '../equipo/team-stats-view'
import { EstadisticasShell } from './estadisticas-shell'

const roleLabels: Record<string, string> = { entrenador: 'Entrenador', staff: 'Staff', directivo: 'Directivo', atleta: 'Atleta' }

// Estadísticas de una persona: elige uno de sus equipos (con sus cargos) y abre su ficha, partidos y tests.
// Sin equipos, muestra la vista de respaldo (estadísticas personales o resumen general).
export function PersonaTeamStats({ fallback }: { fallback: ReactNode }) {
  const { teams, loading } = useMyTeams()
  // ?equipo=<id> (desde la vista del equipo) lo deja elegido al abrir.
  const [selected, setSelected] = useState(() => (typeof window === 'undefined' ? '' : (new URLSearchParams(window.location.search).get('equipo') ?? '')))
  const team = teams.find((item) => item.id === selected) ?? teams[0] ?? null
  const ctx = useTeamById(team?.id ?? null, team?.name ?? '')

  if (loading) return <main className="ax-v2 min-h-screen lg:ml-64" />
  if (!team) return <>{fallback}</>

  const picker =
    teams.length > 1 ? (
      <div className="max-w-sm">
        <Select
          label="Equipo"
          value={team.id}
          onChange={setSelected}
          options={teams.map((item) => ({ value: item.id, label: `${item.name} · ${item.roles.map((role) => roleLabels[role]).join(', ')}` }))}
        />
      </div>
    ) : null

  const partidos = ctx.status === 'listo' ? <TeamStatsView ctx={ctx} /> : <p className="text-sm text-[var(--ax-muted)]">Cargando estadísticas del equipo…</p>
  return <EstadisticasShell key={team.id} teamId={team.id} partidos={partidos} teamPicker={picker} />
}
