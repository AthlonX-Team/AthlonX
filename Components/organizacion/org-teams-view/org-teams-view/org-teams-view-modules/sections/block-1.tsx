'use client'

import { Info } from 'lucide-react'
import { Button, ButtonLink, Card, CardHeader, FieldLabel, Notice, PageHeader, Select, inputClass } from '../../../../../mi-equipo/ui'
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
    disciplines,
    logoUrl,
    creating,
    setCreating,
    form,
    setForm,
    saving,
    message,
    setMessage,
    attendanceOn,
    reportsOn,
    logoOn,
    byGroup,
    ownLimit,
    ownUsed,
    ownAtLimit,
    createTeam,
    reportRows,
    reportHeader,
  } = vm
  return (
    <>
      <div className="mx-auto max-w-[1184px] space-y-5 px-4 pb-16 pt-5 sm:space-y-6 sm:px-8 sm:pt-8 lg:px-10">
        <PageHeader
          title="Equipos"
          actions={
            <Button
              variant="primary"
              aria-expanded={creating}
              onClick={() => {
                setCreating((open) => !open)
                setMessage(null)
              }}
            >
              + Crear equipo
            </Button>
          }
        />
        <TeamsTabs active="equipos" />

        {message && (
          <Notice tone={message.tone} icon={Info}>
            {message.text}
          </Notice>
        )}

        {creating && (
          <Card>
            <CardHeader
              id="crear-equipo"
              title="Nuevo equipo propio"
              actions={
                <Button variant="secondary" onClick={() => setCreating(false)}>
                  Cancelar
                </Button>
              }
            />
            {ownAtLimit ? (
              <div className="mt-5">
                <LockedFeature label={`Tu plan ${plan?.name ?? ''} permite ${ownLimit} equipos propios`} />
              </div>
            ) : (
              <div className="mt-5 grid gap-5 md:grid-cols-3">
                <label className="block">
                  <FieldLabel>Nombre</FieldLabel>
                  <input className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </label>
                <Select label="Disciplina" value={form.discipline} options={disciplines} onChange={(value) => setForm({ ...form, discipline: value })} />
                <label className="block">
                  <FieldLabel>Ciudad</FieldLabel>
                  <input className={inputClass} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
                </label>
                <div className="flex justify-end md:col-span-3">
                  <Button variant="primary" disabled={saving} onClick={() => void createTeam()}>
                    {saving ? 'Creando…' : 'Crear equipo'}
                  </Button>
                </div>
              </div>
            )}
          </Card>
        )}

        <Card className="flex flex-col gap-3.5">
          <CardHeader id="limites" title="Límites del plan" />
          {usage && (
            <>
              <LimitMeter label="Equipos propios" used={ownUsed} limit={usage.limits?.equipos_propios ?? null} />
              <LimitMeter label="Equipos afiliados" used={usage.usage?.equipos_afiliados ?? 0} limit={usage.limits?.equipos_afiliados ?? null} />
            </>
          )}
        </Card>

        {groups.map((group) => {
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
