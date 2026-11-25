'use client'

import { ReactNode } from 'react'
import { Badge, ButtonLink, EntityMark } from '../ui'
import type { MyTeam } from '../use-my-teams'
import { ActivitiesCard, CallupsCard, FeeCard, RosterCard } from './team-view-cards'
import { FichaCard, FinanceCard, HealthCard, PlanCard } from './team-view-manage-cards'
import { CallupsTab, RosterTab, TeamTab, TeamTabBar } from './team-view-tabs'
import { useCoachLimit } from './use-coach-limit'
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

// Vista unificada de un equipo: cada pestaña y cada tarjeta aparecen solo si alguno de tus cargos las habilita.
export function TeamView({ team, tab, onTab }: { team: MyTeam; tab: TeamTab; onTab: (tab: TeamTab) => void }) {
  const overview = useTeamOverview(team.id, team.roles)
  const coach = team.roles.includes('entrenador')
  const athlete = team.roles.includes('atleta')
  const director = team.roles.includes('directivo')
  const staff = team.roles.includes('staff')
  const limit = useCoachLimit(team.id, coach)
  const code = overview.staffCode ?? ''
  const staffLabel = positionLabels[code] ? `Staff · ${positionLabels[code]}` : 'Staff'
  const canManageTests = coach || director || testCodes.includes(code)

  const tabs = [
    { id: 'resumen' as const, label: 'Resumen', show: true },
    { id: 'plantilla' as const, label: 'Plantilla', show: coach || staff || director },
    { id: 'convocatorias' as const, label: 'Convocatorias', show: coach || athlete },
    { id: 'cuota' as const, label: 'Mi cuota', show: athlete },
  ].filter((item) => item.show)
  const current = tabs.some((item) => item.id === tab) ? tab : 'resumen'
  const links = [
    { label: 'Finanzas', href: `/finanzas?equipo=${team.id}`, show: director },
    { label: 'Salud', href: '/carga-salud', show: overview.health !== null },
    { label: 'Estadísticas', href: `/estadisticas?equipo=${team.id}`, show: true },
  ]
    .filter((link) => link.show)
    .map((link) => (
      <ButtonLink key={link.label} href={link.href} size="sm" variant="secondary">
        {link.label}
      </ButtonLink>
    ))

  const healthCard = overview.health && <HealthCard health={overview.health} roleLabel={coach ? 'Entrenador' : positionLabels[code] ?? 'Staff'} />
  // La tarjeta principal va junto a las actividades: cuota (atleta), plan (directivo) o salud.
  const side: ReactNode = athlete ? <FeeCard fee={overview.fee} teamId={team.id} /> : director ? <PlanCard plan={overview.plan} /> : healthCard
  const rosterLabel = coach ? 'Entrenador' : director ? 'Directivo' : 'Staff'
  const rest: ReactNode[] = [
    (coach || staff || director) && <RosterCard key="plantilla" players={overview.players} manage={coach} roleLabel={rosterLabel} onOpen={() => onTab('plantilla')} />,
    (coach || athlete) && <CallupsCard key="convocatorias" coach={coach} onOpen={() => onTab('convocatorias')} />,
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
      <TeamTabBar tabs={tabs} active={current} onTab={onTab} links={links} />
      {overview.error && (
        <p role="alert" className="text-sm text-[var(--ax-danger-text)]">
          {overview.error}
        </p>
      )}
      {current === 'resumen' && (
        <>
          <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <ActivitiesCard items={overview.activities} canRespond={athlete || coach || staff} onRespond={(item, response) => void overview.respond(item, response)} />
            {side}
          </div>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{rest}</div>
        </>
      )}
      {current === 'plantilla' && <RosterTab team={team} manage={coach} limit={limit} />}
      {current === 'convocatorias' && <CallupsTab team={team} coach={coach} athlete={athlete} limit={limit} />}
      {current === 'cuota' && (
        <div className="max-w-md">
          <FeeCard fee={overview.fee} teamId={team.id} />
        </div>
      )}
    </div>
  )
}
