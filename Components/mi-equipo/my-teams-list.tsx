'use client'

import { Shield } from 'lucide-react'
import type { AccountRole } from '../../lib/account-contexts/types'
import { Badge, ButtonLink, Card, EmptyState, EntityMark } from './ui'
import type { MyTeam } from './use-my-teams'

const roleLabels: Record<AccountRole, string> = { entrenador: 'Entrenador', staff: 'Staff', directivo: 'Directivo', atleta: 'Atleta' }

// Lista de equipos de la persona con sus cargos. Cada equipo abre su vista unificada, con lo de todos sus cargos.
export function MyTeamsList({ teams }: { teams: MyTeam[] }) {
  if (!teams.length) {
    return <EmptyState icon={Shield} title="Sin equipos" description="Cuando te unas a un equipo o te inviten, aparecerá aquí con tus cargos." />
  }
  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {teams.map((team) => (
        <li key={team.id}>
          <Card labelledBy={`equipo-${team.id}`} className="flex h-full flex-col gap-4">
            <div className="flex items-center gap-3">
              <EntityMark name={team.name} src={team.logoUrl} />
              <div className="min-w-0">
                <h2 id={`equipo-${team.id}`} className="truncate text-base font-semibold text-[var(--ax-text)]">
                  {team.name}
                </h2>
                <p className="text-[13px] text-[var(--ax-muted)]">{team.city ? `${team.discipline} · ${team.city}` : team.discipline}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2" aria-label="Tus cargos en este equipo">
              {team.roles.map((role) => (
                <Badge key={role} tone={role === 'atleta' ? 'neutral' : 'success'}>
                  {roleLabels[role]}
                </Badge>
              ))}
            </div>
            <div className="mt-auto">
              <ButtonLink href={`/mi-equipo/${team.id}`}>Abrir equipo</ButtonLink>
            </div>
          </Card>
        </li>
      ))}
    </ul>
  )
}
