'use client'

import { Info } from 'lucide-react'
import { Button, Card, CardHeader, Notice, PageHeader } from '../mi-equipo/ui'
import { Chip } from '../organizacion/plan-ui/chip'
import { LimitMeter } from '../organizacion/plan-ui/limit-meter'
import { LockedFeature } from '../organizacion/plan-ui/locked-feature'
import { downloadCsv, printReport } from '../organizacion/plan-ui/utils'
import { PeriodControls, yearsFor } from '../estadisticas/periodo'
import { type ActiveTeam } from './team-plan/types'
import { useTeamStats } from './use-team-stats'


// Estadísticas del equipo por semana, mes o año (año calendario). Free: año actual. Pro: años anteriores y comparación.
export function TeamStatsView({ ctx }: { ctx: ActiveTeam }) {
  const { team, usage, isPro, reportsOn, currentYear, mode, setMode, anchor, setAnchor, year, setYear, stats, years, error, range, periodYear, locked, header, rows, summary } = useTeamStats(ctx)
  return (
    <main className="ax-v2 min-h-screen bg-transparent text-[var(--ax-text)] lg:ml-64">
      <div className="mx-auto max-w-[1184px] space-y-5 px-4 pb-16 pt-5 sm:space-y-6 sm:px-8 sm:pt-8 lg:px-10">
        <PageHeader
          title="Estadísticas"
          actions={
            reportsOn && (
              <Button
                variant="secondary"
                onClick={() => {
                  printReport(`Estadísticas · ${team.name}`, header, rows())
                  downloadCsv('estadisticas.csv', header, rows())
                }}
              >
                Exportar PDF / CSV
              </Button>
            )
          }
        />
        {error && (
          <Notice tone="danger" icon={Info}>
            {error}
          </Notice>
        )}
        <PeriodControls mode={mode} onMode={setMode} anchor={anchor} onAnchor={setAnchor} year={year} onYear={setYear} years={yearsFor(isPro, currentYear)} />
        {!isPro && <p className="text-[13px] text-[var(--ax-muted)]">Plan {usage?.plan}: estadísticas del año actual. Los años anteriores son de Pro.</p>}
        <div className="flex flex-wrap items-end gap-3">
          <Chip tone="accent">{`Periodo · ${range.from} – ${range.to}`}</Chip>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {(
            [
              ['Partidos jugados', summary?.jugados],
              ['Ganados', summary?.ganados],
              ['Empatados', summary?.empatados],
              ['Perdidos', summary?.perdidos],
            ] as const
          ).map(([label, value]) => (
            <div key={label} className="rounded-[20px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[.1em] text-[var(--ax-muted)]">{label}</p>
              <p className="mt-1.5 font-display text-[36px] leading-none">{locked ? '—' : (value ?? '—')}</p>
            </div>
          ))}
        </div>
        <Card>
          <CardHeader id="jugadores" title="Estadísticas por jugador" />
          {locked ? (
            <div className="mt-4">
              <LockedFeature label="Estadísticas de años anteriores" />
            </div>
          ) : !stats || stats.players.length === 0 ? (
            <p className="mt-4 text-sm text-[var(--ax-muted)]">Todavía no hay partidos finalizados en este periodo.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--ax-line)] text-[11px] uppercase tracking-[.12em] text-[var(--ax-muted)]">
                    {header.map((h) => (
                      <th key={h} className="py-3 pr-3 font-semibold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {stats.players.map((p) => (
                    <tr key={p.nombre} className="border-b border-[var(--ax-line)] last:border-0">
                      <td className="py-3 pr-3 font-semibold">{p.nombre}</td>
                      <td className="py-3 pr-3 text-[var(--ax-text-secondary)]">{p.posicion}</td>
                      <td className="py-3 pr-3 tabular-nums">{p.partidos}</td>
                      <td className="py-3 pr-3 tabular-nums">{p.anotaciones}</td>
                      <td className="py-3 pr-3 tabular-nums">{p.puntos}</td>
                      <td className="py-3 pr-3 tabular-nums">{p.tarjetas}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
        <Card className="flex flex-col gap-3.5">
          <CardHeader id="comparar" title="Comparar años" />
          {!isPro ? (
            <LockedFeature label="Comparar años y rendimiento" />
          ) : years.length === 0 ? (
            <p className="text-sm text-[var(--ax-muted)]">Todavía no hay años con partidos finalizados.</p>
          ) : (
            years.map((s) => (
              <LimitMeter key={s.temporada} label={`${s.temporada} · ${s.ganados} de ${s.jugados} ganados`} used={s.jugados ? Math.round((100 * s.ganados) / s.jugados) : 0} limit={100} />
            ))
          )}
        </Card>
        <Card className="flex flex-col gap-3">
          <CardHeader id="reportes" title="Reportes" />
          {!reportsOn ? (
            <LockedFeature label="Reportes de plantilla y estadísticas en PDF y CSV" />
          ) : (
            <div className="flex flex-wrap gap-2.5">
              <Button variant="secondary" onClick={() => printReport(`Estadísticas · ${team.name}`, header, rows())}>
                Descargar PDF
              </Button>
              <Button variant="secondary" onClick={() => downloadCsv('estadisticas.csv', header, rows())}>
                Descargar CSV
              </Button>
            </div>
          )}
        </Card>
      </div>
    </main>
  )
}
