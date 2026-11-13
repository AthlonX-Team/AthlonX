'use client'

import { Info } from 'lucide-react'
import { Button, ButtonLink, Card, CardHeader, FieldLabel, Notice, PageHeader, inputClass } from '../../../../../mi-equipo/ui'
import { LimitMeter } from '../../../../plan-ui/limit-meter'
import { LockedFeature } from '../../../../plan-ui/locked-feature'
import { TeamsTabs } from '../../../../plan-ui/teams-tabs'
import { downloadCsv, printReport } from '../../../../plan-ui/utils'
import { TournamentRow } from '../../../tournament-row'
import { isLeague } from '../../../utils'
import type { OrgtournamentsviewVm } from '../hooks/use-org-tournaments-view-state'

export function OrgtournamentsviewBlock1({ vm }: { vm: OrgtournamentsviewVm }) {
  const {
    organization,
    plan,
    usage,
    sponsors,
    logoUrl,
    sponsorForm,
    setSponsorForm,
    message,
    officialOn,
    sponsorsOn,
    reportsOn,
    logoOn,
    quick,
    official,
    active,
    limits,
    used,
    saveSponsor,
    removeSponsor,
    reportHeader,
    reportRows,
  } = vm
  return (
    <>
      <div className="mx-auto max-w-[1184px] space-y-5 px-4 pb-16 pt-5 sm:space-y-6 sm:px-8 sm:pt-8 lg:px-10">
        <PageHeader
          title="Torneos"
          actions={
            <ButtonLink href="/eventos?crear=1" variant="primary">
              + Crear torneo
            </ButtonLink>
          }
        />
        <TeamsTabs active="torneos" />

        {message && (
          <Notice tone={message.tone} icon={Info}>
            {message.text}
          </Notice>
        )}

        <Card className="flex flex-col gap-3.5">
          <CardHeader id="rapidos" title="Torneos rápidos" />
          <p className="text-[13px] text-[var(--ax-muted)]">Con equipos temporales.</p>
          {usage && <LimitMeter label="Torneos rápidos activos" used={used.torneos_rapidos ?? 0} limit={limits.torneos_rapidos ?? null} />}
          {quick.length === 0 && <p className="text-sm text-[var(--ax-muted)]">Todavía no hay torneos rápidos.</p>}
          {quick.map((t) => (
            <TournamentRow key={t.tournament_id} tournament={t} />
          ))}
        </Card>

        <Card className="flex flex-col gap-3.5">
          <CardHeader id="oficiales" title="Torneos oficiales" />
          <p className="text-[13px] text-[var(--ax-muted)]">Solo por invitación.</p>
          {officialOn ? (
            usage && <LimitMeter label="Torneos oficiales activos" used={used.torneos_oficiales ?? 0} limit={limits.torneos_oficiales ?? null} />
          ) : (
            <LockedFeature label="Torneos oficiales por invitación" />
          )}
          {official.map((t) => (
            <TournamentRow key={t.tournament_id} tournament={t} />
          ))}
          {officialOn && official.length === 0 && <p className="text-sm text-[var(--ax-muted)]">Todavía no hay torneos oficiales.</p>}
        </Card>

        <Card className="flex flex-col gap-3.5">
          <CardHeader id="formato-liga" title="Formato liga: con fases o final directa" />
          {!officialOn && (
            <>
              <p className="text-[13px] text-[var(--ax-muted)]">Disponible en tu torneo rápido activo ({limits.torneos_rapidos ?? 1}).</p>
              <LockedFeature label="Ligas en torneos oficiales" />
            </>
          )}
          {officialOn && limits.torneos_rapidos === null && limits.torneos_oficiales === null && (
            <p className="text-[13px] text-[var(--ax-muted)]">Ligas activas sin límite, en torneos rápidos y oficiales.</p>
          )}
          {officialOn && !(limits.torneos_rapidos === null && limits.torneos_oficiales === null) && (
            <>
              <LimitMeter label="Ligas activas en torneos rápidos" used={quick.filter((t) => active(t) && isLeague(t)).length} limit={limits.torneos_rapidos ?? null} />
              <LimitMeter label="Ligas activas en torneos oficiales" used={official.filter((t) => active(t) && isLeague(t)).length} limit={limits.torneos_oficiales ?? null} />
            </>
          )}
        </Card>

        <Card className="flex flex-col gap-3.5">
          <CardHeader id="patrocinios" title="Patrocinios" />
          {!sponsorsOn ? (
            <LockedFeature label="Patrocinios visibles en las páginas de torneos" plan="Élite" />
          ) : (
            <>
              <p className="text-[13px] text-[var(--ax-muted)]">Muestra los logotipos de tus patrocinadores en la página pública del torneo.</p>
              {sponsors.map((sponsor) => (
                <div key={sponsor.id} className="flex items-center gap-3 border-t border-[var(--ax-line)] pt-3">
                  {sponsor.logo_url && <img src={sponsor.logo_url} alt="" className="h-9 w-9 rounded-[10px] object-contain" />}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[var(--ax-text)]">{sponsor.name}</p>
                    {sponsor.website_url && <p className="truncate text-xs text-[var(--ax-muted)]">{sponsor.website_url}</p>}
                  </div>
                  <Button variant="secondary" size="sm" onClick={() => void removeSponsor(sponsor.id)}>
                    Quitar
                  </Button>
                </div>
              ))}
              {sponsorForm ? (
                <div className="grid gap-4 rounded-[14px] border border-[var(--ax-line)] p-4 md:grid-cols-3">
                  <label className="block">
                    <FieldLabel>Nombre</FieldLabel>
                    <input className={inputClass} value={sponsorForm.name} onChange={(e) => setSponsorForm({ ...sponsorForm, name: e.target.value })} />
                  </label>
                  <label className="block">
                    <FieldLabel>Enlace del logotipo</FieldLabel>
                    <input className={inputClass} value={sponsorForm.logo} onChange={(e) => setSponsorForm({ ...sponsorForm, logo: e.target.value })} placeholder="https://…" />
                  </label>
                  <label className="block">
                    <FieldLabel>Sitio web</FieldLabel>
                    <input className={inputClass} value={sponsorForm.web} onChange={(e) => setSponsorForm({ ...sponsorForm, web: e.target.value })} placeholder="https://…" />
                  </label>
                  <div className="flex justify-end gap-2.5 md:col-span-3">
                    <Button variant="secondary" onClick={() => setSponsorForm(null)}>
                      Cancelar
                    </Button>
                    <Button variant="primary" onClick={() => void saveSponsor()}>
                      Guardar patrocinador
                    </Button>
                  </div>
                </div>
              ) : (
                <div>
                  <Button variant="secondary" onClick={() => setSponsorForm({ name: '', logo: '', web: '' })}>
                    Agregar patrocinador
                  </Button>
                </div>
              )}
            </>
          )}
        </Card>

        <Card className="flex flex-col gap-3.5">
          <CardHeader id="reportes-torneos" title="Reportes de torneos" />
          {!reportsOn ? (
            <LockedFeature label="Reportes en PDF y CSV" />
          ) : (
            <>
              <p className="text-[13px] text-[var(--ax-muted)]">{logoOn ? 'Reportes en PDF y CSV, con el logotipo de la organización.' : 'Reportes en PDF y CSV.'}</p>
              <div className="flex flex-wrap gap-2.5">
                <Button variant="secondary" onClick={() => printReport(`Torneos · ${organization?.name ?? ''}`, reportHeader, reportRows(), logoOn ? logoUrl : null)}>
                  Descargar PDF
                </Button>
                <Button variant="secondary" onClick={() => downloadCsv('torneos.csv', reportHeader, reportRows())}>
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
