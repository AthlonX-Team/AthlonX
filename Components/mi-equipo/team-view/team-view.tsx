'use client'

import { ReactNode } from 'react'
import { Badge, ButtonLink, EntityMark } from '../ui'
import type { MyTeam } from '../use-my-teams'
import { ActivitiesCard, CallupsCard, FeeCard, RosterCard } from './team-view-cards'
import { FichaCard, FinanceCard, HealthCard, PlanCard } from './team-view-manage-cards'
import { useTeamOverview } from './use-team-overview'

const roleLabels: Record<string, string> = { entrenador: 'Entrenador', directivo: 'Directivo', atleta: 'Atleta', staff: 'Staff' }
const positionLabels: Record<string, string> = {
  medico: 'Médico',
  fisioterapeuta: 'Fisioterapeuta',
  preparador_fisico: 'Preparador físico',
  analista: 'Analista',
  logistica: 'Logística',
  utilero: 'Utilero',
}
// Cargos de staff que gestionan tests (igual que is_team_test_manager en la base).
const testCodes = ['logistica', 'preparador_fisico', 'analista', 'medico', 'fisioterapeuta']

// Vista unificada de un equipo: cada tarjeta aparece solo si alguno de tus cargos la habilita.
export function TeamView({ team }: { team: MyTeam }) {
  const overview = useTeamOverview(team.id, team.roles)
  const coach = team.roles.includes('entrenador')
  const athlete = team.roles.includes('atleta')
  const director = team.roles.includes('directivo')
  const staff = team.roles.includes('staff')
  const code = overview.staffCode ?? ''
  const staffLabel = positionLabels[code] ? `Staff · ${positionLabels[code]}` : 'Staff'
  const canManageTests = coach || director || testCodes.includes(code)
  const rosterHref = coach ? `/entrenador/equipo/${team.id}` : `/equipos/${team.id}`

  const tabs: Array<{ label: string; href: string; show: boolean }> = [
    { label: 'Resumen', href: `/mi-equipo/${team.id}`, show: true },
    { label: 'Plantilla', href: rosterHref, show: coach || staff || director },
    { label: 'Convocatorias', href: coach ? `/entrenador/equipo/${team.id}` : '/atleta', show: coach || athlete },
    { label: 'Mi cuota', href: '/atleta', show: athlete },
    { label: 'Finanzas', href: `/finanzas?equipo=${team.id}`, show: director },
    { label: 'Salud', href: '/carga-salud', show: overview.health !== null },
    { label: 'Estadísticas', href: `/estadisticas?equipo=${team.id}`, show: true },
  ]
  const healthCard = overview.health && <HealthCard health={overview.health} roleLabel={coach ? 'Entrenador' : positionLabels[code] ?? 'Staff'} />
  // La tarjeta principal va junto a las actividades: cuota (atleta), plan (directivo) o salud.
  const side: ReactNode = athlete ? <FeeCard fee={overview.fee} /> : director ? <PlanCard plan={overview.plan} /> : healthCard
  const rest: ReactNode[] = [
    (coach || staff || director) && <RosterCard key="plantilla" teamId={team.id} players={overview.players} manage={coach} roleLabel={coach ? 'Entrenador' : director ? 'Directivo' : 'Staff'} />,
    (coach || athlete) && <CallupsCard key="convocatorias" teamId={team.id} coach={coach} athlete={athlete} />,
    (athlete || director) && healthCard && <div key="salud">{healthCard}</div>,
    director && <FinanceCard key="finanzas" teamId={team.id} />,
    director && athlete && <PlanCard key="plan" plan={overview.plan} />,
    <FichaCard key="ficha" teamId={team.id} canManage={canManageTests} />,
  ].filter(Boolean)

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center gap-4">
        <EntityMark name={team.name} src={team.logoUrl} size={64} />
        <div className="min-w-0 space-y-1">
          <h1 className="font-display text-[34px] uppercase leading-none sm:text-[44px]">{team.name}</h1>
          <p className="text-sm text-[var(--ax-muted)]">{team.city ? `${team.discipline} · ${team.city}` : team.discipline}</p>
        </div>
        <div className="flex flex-wrap gap-2" aria-label="Tus cargos en este equipo">
          {team.roles.map((role) => (
            <Badge key={role} tone={role === 'atleta' ? 'neutral' : 'success'}>
              {role === 'staff' ? staffLabel : roleLabels[role]}
            </Badge>
          ))}
        </div>
      </header>
      <nav aria-label="Secciones del equipo" className="-mx-1 flex gap-2 overflow-x-auto px-1">
        {tabs.filter((tab) => tab.show).map((tab, index) => (
          <ButtonLink key={tab.label} href={tab.href} size="sm" variant={index === 0 ? 'primary' : 'secondary'}>
            {tab.label}
          </ButtonLink>
        ))}
      </nav>
      {overview.error && (
        <p role="alert" className="text-sm text-[var(--ax-danger-text)]">
          {overview.error}
        </p>
      )}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <ActivitiesCard items={overview.activities} canRespond={athlete || coach || staff} onRespond={(item, response) => void overview.respond(item, response)} />
        {side}
      </div>
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{rest}</div>
    </div>
  )
}
