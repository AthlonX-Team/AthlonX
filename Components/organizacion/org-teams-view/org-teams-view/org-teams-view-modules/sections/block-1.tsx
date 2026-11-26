'use client'

import { Info } from 'lucide-react'
import { Button, ButtonLink, Card, CardHeader, Notice, PageHeader } from '../../../../../mi-equipo/ui'
import { OrgTeamInvitePanel } from '../../../org-team-invite-panel'
import { Chip } from '../../../../plan-ui/chip'
import { LimitMeter } from '../../../../plan-ui/limit-meter'
import { LockedFeature } from '../../../../plan-ui/locked-feature'
import { TeamsTabs } from '../../../../plan-ui/teams-tabs'
import { downloadCsv, printReport } from '../../../../plan-ui/utils'
import { groups } from '../../../utils'
import type { OrgteamsviewVm } from '../hooks/use-org-teams-view-state'

export function OrgteamsviewBlock1({ vm }: { vm: OrgteamsviewVm }) {
  const {
    organization,
    plan,
    usage,
    attendance,
    logoUrl,
    teams,
    reload,
    message,
    attendanceOn,
    reportsOn,
    logoOn,
    byGroup,
    reportRows,
    reportHeader,
  } = vm
  return (
    <>
      <div className="mx-auto max-w-[1184px] space-y-5 px-4 pb-16 pt-5 sm:space-y-6 sm:px-8 sm:pt-8 lg:px-10">
        <PageHeader title="Equipos" description="Equipos que forman parte de tu organización. Cada equipo lo administra su propia cuenta." />
        <TeamsTabs active="equipos" />

        {message && (
          <Notice tone={message.tone} icon={Info}>
            {message.text}
          </Notice>
        )}

        {organization && (
          <OrgTeamInvitePanel
            organizationId={organization.id}
            limit={usage?.limits?.equipos_afiliados ?? null}
            affiliated={usage?.usage?.equipos_afiliados ?? 0}
            planName={plan?.name ?? ''}
            teamIds={teams.map((team) => team.team_id)}
            onChanged={() => void reload()}
          />
        )}

        {groups.filter((group) => group.id !== 'propio' || (byGroup.get('propio') ?? []).length > 0).map((group) => {
          const list = byGroup.get(group.id) ?? []
          return (
            <Card key={group.id} className="flex flex-col gap-3.5">
              <CardHeader id={`grupo-${group.id}`} title={group.title} />
              {group.description && <p className="text-[13px] text-[var(--ax-muted)]">{group.description}</p>}
              {list.length === 0 && <p className="text-sm text-[var(--ax-muted)]">{group.empty}</p>}
              {list.map((team) => (
                <div key={team.team_id} className="flex flex-col gap-3 border-t border-[var(--ax-line)] pt-3 first-of-type:border-0 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[var(--ax-text)]">{team.team_name}</p>
                    <p className="text-xs text-[var(--ax-muted)]">
                      {[
                        team.discipline,
                        group.id === 'propio' ? team.athlonx_code : group.id === 'afiliado' ? `dueño: ${team.owner_name}` : team.via_organization ? `vía ${team.via_organization}` : null,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Chip tone={group.tone}>{group.chip}</Chip>
                    <span className="text-[13px] text-[var(--ax-muted)]">
                      {team.members} {team.members === 1 ? 'miembro' : 'miembros'}
                    </span>
                    <ButtonLink href="/calendario" variant="secondary">
                      Ver calendario
                    </ButtonLink>
                  </div>
                </div>
              ))}
            </Card>
          )
        })}

        <Card className="flex flex-col gap-3.5">
          <CardHeader id="asistencia" title="Asistencia resumida por equipo" />
          {!attendanceOn && <LockedFeature label="Asistencia resumida por equipo" />}
          {attendanceOn && attendance.length === 0 && <p className="text-sm text-[var(--ax-muted)]">Aún no hay respuestas de asistencia en los últimos 90 días.</p>}
          {attendanceOn && attendance.map((row) => <LimitMeter key={row.team_id} label={row.team_name} used={row.percent} limit={100} />)}
        </Card>

        <Card className="flex flex-col gap-3.5">
          <CardHeader id="reportes" title="Reportes" />
          {!reportsOn ? (
            <LockedFeature label="Reportes en PDF y CSV" />
          ) : (
            <>
              <p className="text-[13px] text-[var(--ax-muted)]">{logoOn ? 'Reportes en PDF y CSV, con el logotipo de la organización.' : 'Reportes en PDF y CSV.'}</p>
              <div className="flex flex-wrap gap-2.5">
                <Button variant="secondary" onClick={() => printReport(`Equipos · ${organization?.name ?? ''}`, reportHeader, reportRows(), logoOn ? logoUrl : null)}>
                  Descargar PDF
                </Button>
                <Button variant="secondary" onClick={() => downloadCsv('equipos.csv', reportHeader, reportRows())}>
                  Descargar CSV
                </Button>
              </div>
            </>
          )}
        </Card>
      </div>
    </>
  )
}
