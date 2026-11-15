'use client'

import { ReactNode } from 'react'
import { LockedFeature } from '../../organizacion/plan-ui/locked-feature'
import { TeamCallupsPanel } from '../../team-callups-panel'
import { TeamRosterPanel } from '../../team-roster-panel/team-roster-panel/team-roster-panel'
import { TeamCallupsCard } from '../team-callups-card'
import { TeamRosterCard } from '../team-roster-card/team-roster-card'
import { useTeamRoster } from '../use-team-roster/utils/utils'
import type { MyTeam } from '../use-my-teams'
import type { CoachLimit } from './use-coach-limit'

export type TeamTab = 'resumen' | 'plantilla' | 'convocatorias' | 'cuota'
export const teamTabs: TeamTab[] = ['resumen', 'plantilla', 'convocatorias', 'cuota']

// Pestañas propias de la vista del equipo; Finanzas, Salud y Estadísticas siguen siendo enlaces a su sección.
export function TeamTabBar({ tabs, active, onTab, links }: { tabs: Array<{ id: TeamTab; label: string }>; active: TeamTab; onTab: (tab: TeamTab) => void; links: ReactNode }) {
  return (
    <nav aria-label="Secciones del equipo" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          aria-current={active === tab.id ? 'page' : undefined}
          onClick={() => onTab(tab.id)}
          className={[
            'inline-flex h-9 shrink-0 cursor-pointer items-center rounded-[10px] px-3.5 text-[13px] font-medium transition-colors',
            active === tab.id ? 'bg-[var(--ax-accent)] text-[var(--ax-on-accent)]' : 'border border-[var(--ax-line-strong)] text-[var(--ax-text)] hover:bg-[var(--ax-hover)]',
          ].join(' ')}
        >
          {tab.label}
        </button>
      ))}
      {links}
    </nav>
  )
}

function LimitNotice({ limit }: { limit: CoachLimit }) {
  if (limit.status === 'cargando') return <p className="text-sm text-[var(--ax-muted)]">Revisando tu plan…</p>
  const label = `Tu plan permite ${limit.limit} ${limit.limit === 1 ? 'equipo a cargo' : 'equipos a cargo'}. Este equipo queda en modo lectura.`
  return <LockedFeature label={label} />
}

// Plantilla: el entrenador dentro del límite de su plan la gestiona; los demás cargos la ven en modo lectura.
export function RosterTab({ team, manage, limit }: { team: MyTeam; manage: boolean; limit: CoachLimit }) {
  const canManage = manage && limit.status === 'permitido'
  const roster = useTeamRoster(canManage ? undefined : team.id)
  if (canManage) return <TeamRosterPanel teamId={team.id} />
  return (
    <div className="space-y-4">
      {manage && <LimitNotice limit={limit} />}
      <TeamRosterCard teamId={team.id} canManage={false} discipline={team.discipline} {...roster} />
    </div>
  )
}

// Convocatorias: el entrenador dentro del límite arma las listas; el atleta ve si está convocado.
export function CallupsTab({ team, coach, athlete, limit }: { team: MyTeam; coach: boolean; athlete: boolean; limit: CoachLimit }) {
  const canManage = coach && limit.status === 'permitido'
  return (
    <div className="space-y-4">
      {coach && !canManage && <LimitNotice limit={limit} />}
      {canManage && <TeamCallupsPanel teamId={team.id} teamName={team.name} />}
      {!canManage && (athlete || coach) && <TeamCallupsCard teamId={team.id} teamName={team.name} />}
    </div>
  )
}
