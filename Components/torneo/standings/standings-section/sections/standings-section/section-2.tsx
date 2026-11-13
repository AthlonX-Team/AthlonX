import { Table2 } from 'lucide-react'
import { Card, EmptyState } from '../../../../../mi-equipo/ui'
import { signed } from '../../../../../../lib/standings-print'
import type { StandingssectionVm } from '../../_hooks/standings-section-vm'
import { StandingsAdjustmentsCard } from './standings-adjustments-card'
import { StandingsDesktopTable } from './standings-desktop-table'
import { StandingsMobileList } from './standings-mobile-list'

export function StandingssectionSection2({ vm }: { vm: StandingssectionVm }) {
  const { lastScheduledDate, current, scoring, tiebreakLabel, shownZone, hasAdjustments } = vm
  return (
    <>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px] xl:gap-6">
        <Card labelledBy="standings-title" className="sm:p-6">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[.16em] text-[var(--ax-accent-text)]">{current.name}</p>
              <h2 id="standings-title" className="mt-1 font-display text-[26px] uppercase leading-none tracking-[.02em] text-[var(--ax-text)] sm:text-[30px]">
                Tabla de posiciones
              </h2>
              <p className="mt-1.5 text-[13px] text-[var(--ax-muted)]">
                {current.total
                  ? `${current.started ? `Después de la fecha ${current.lastDate} de ${lastScheduledDate}` : 'Antes de la primera fecha'} · ${current.finished} de ${current.total} partidos jugados`
                  : 'Todavía no hay fixture para esta división'}
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {scoring.map(([label, value]) => (
                <span key={label} className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ax-surface-raised)] px-2.5 py-1 text-xs font-medium text-[var(--ax-muted)]">
                  {label}
                  <b className="font-bold text-[var(--ax-text)]">{value}</b>
                </span>
              ))}
            </div>
          </div>

          {current.rows.length ? (
            <>
              {/* Escritorio y tablet */}
              <StandingsDesktopTable vm={vm} />
              {/* Móvil */}
              <StandingsMobileList vm={vm} />

              <div className="mt-4 flex flex-col gap-1.5 text-xs text-[var(--ax-muted)] md:flex-row md:flex-wrap md:gap-x-5">
                {shownZone > 0 && (
                  <span className="inline-flex items-center gap-2">
                    <span aria-hidden="true" className="h-2.5 w-2.5 rounded-[3px] bg-[var(--ax-accent)]" />
                    {current.zoneLabel}
                  </span>
                )}
                {current.adjustments.length > 0 && <span>Pts incluye los ajustes administrativos</span>}
                {!current.started && <span>Sin partidos jugados: orden alfabético</span>}
                <span>Desempate: {tiebreakLabel}</span>
              </div>
            </>
          ) : (
            <div className="mt-5">
              <EmptyState icon={Table2} title="Sin equipos en esta división" description="Cuando se inscriban equipos aparecerán aquí con sus puntos." />
            </div>
          )}
        </Card>

        <div className="grid content-start gap-5 md:grid-cols-2 xl:grid-cols-1 xl:gap-6">
          <StandingsAdjustmentsCard vm={vm} />
        </div>
      </div>
    </>
  )
}
