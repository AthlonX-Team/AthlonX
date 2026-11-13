import { Table2 } from 'lucide-react';
import { Card, cx, EmptyState } from '../../../../../mi-equipo/ui';
import { signed } from '../../../../../../lib/standings-print';
import { ResultPills } from '../../../result-pills';
import { TeamCrest } from '../../../team-crest';
import { adjustmentTone } from '../../../utils';
import type { StandingssectionVm } from '../../_hooks/standings-section-vm';

export function StandingssectionSection2({ vm }: { vm: StandingssectionVm }) {
  const { adjustments, historyRef, lastScheduledDate, current, scoring, tiebreakLabel, scored, shownZone, hasAdjustments } = vm
  return (
    <>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px] xl:gap-6">
            <Card labelledBy="standings-title" className="sm:p-6">
              <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-[.16em] text-[var(--ax-accent-text)]">{current.name}</p>
                  <h2 id="standings-title" className="mt-1 font-display text-[26px] uppercase leading-none tracking-[.02em] text-[var(--ax-text)] sm:text-[30px]">Tabla de posiciones</h2>
                  <p className="mt-1.5 text-[13px] text-[var(--ax-muted)]">
                    {current.total
                      ? `${current.started ? `Después de la fecha ${current.lastDate} de ${lastScheduledDate}` : 'Antes de la primera fecha'} · ${current.finished} de ${current.total} partidos jugados`
                      : 'Todavía no hay fixture para esta división'}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {scoring.map(([label, value]) => <span key={label} className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--ax-surface-raised)] px-2.5 py-1 text-xs font-medium text-[var(--ax-muted)]">{label}<b className="font-bold text-[var(--ax-text)]">{value}</b></span>)}
                </div>
              </div>
      
              {current.rows.length ? <>
                {/* Escritorio y tablet */}
                <table className="mt-5 hidden w-full table-fixed border-collapse text-sm md:table">
                  <colgroup>
                    <col className="w-10" /><col /><col className="w-9" /><col className="w-9" /><col className="w-9" /><col className="w-9" />
                    <col className="w-11" /><col className="w-11" /><col className="w-[52px]" />{hasAdjustments && <col className="w-[52px]" />}<col className="w-[60px]" /><col className="w-24" />
                  </colgroup>
                  <thead>
                    <tr className="text-[11px] font-semibold uppercase tracking-[.04em] text-[var(--ax-muted)]">
                      <th scope="col" className="rounded-l-[10px] bg-[var(--ax-surface-sunken)] py-2.5 font-semibold">#</th>
                      <th scope="col" className="bg-[var(--ax-surface-sunken)] py-2.5 text-left font-semibold">Equipo</th>
                      {['PJ', 'G', 'E', 'P', scored[0], scored[1], 'Dif'].map((label) => <th key={label} scope="col" className="bg-[var(--ax-surface-sunken)] py-2.5 font-semibold">{label}</th>)}
                      {hasAdjustments && <th scope="col" title="Ajuste administrativo" className="bg-[var(--ax-surface-sunken)] py-2.5 font-semibold">Ajuste</th>}
                      <th scope="col" className="bg-[var(--ax-surface-sunken)] py-2.5 font-semibold text-[var(--ax-accent-text)]">Pts</th>
                      <th scope="col" className="rounded-r-[10px] bg-[var(--ax-surface-sunken)] py-2.5 font-semibold">Últimos</th>
                    </tr>
                  </thead>
                  <tbody>
                    {current.rows.map((row, index) => {
                      const qualified = index < shownZone
                      const diff = row.pointsFor - row.pointsAgainst
                      return [
                        shownZone > 0 && index === shownZone && <tr key="cut" aria-hidden="true"><td colSpan={hasAdjustments ? 12 : 11} className="py-1.5">
                          <span className="flex items-center gap-2.5"><span className="h-px flex-1 border-t border-dashed border-[var(--ax-accent-line)]" /><span className="text-[11px] font-semibold text-[var(--ax-accent-text)]">{current.zoneLabel}</span></span>
                        </td></tr>,
                        <tr key={row.team.id} className={cx(index > 0 && index !== shownZone && 'border-t border-[var(--ax-line)]')}>
                          <td className="h-14">
                            <span className="flex items-center gap-2.5">
                              <span aria-hidden="true" className={cx('h-6 w-[3px] rounded-sm', qualified && 'bg-[var(--ax-accent)]')} />
                              <span className={cx('text-[13px] font-bold tabular-nums', qualified ? 'text-[var(--ax-accent-text)]' : 'text-[var(--ax-muted)]')}>{index + 1}</span>
                            </span>
                          </td>
                          <td>
                            <span className="flex min-w-0 items-center gap-3">
                              <TeamCrest team={row.team} />
                              <span className="min-w-0">
                                <span className="block truncate font-semibold text-[var(--ax-text)]">{row.team.name}</span>
                              </span>
                            </span>
                          </td>
                          {[row.played, row.wins, row.draws, row.losses].map((value, cell) => <td key={cell} className="text-center tabular-nums text-[var(--ax-text-secondary)]">{value}</td>)}
                          <td className="text-center tabular-nums text-[var(--ax-muted)]">{row.pointsFor}</td>
                          <td className="text-center tabular-nums text-[var(--ax-muted)]">{row.pointsAgainst}</td>
                          <td className={cx('text-center font-semibold tabular-nums', diff > 0 ? 'text-[var(--ax-accent-text)]' : diff < 0 ? 'text-[var(--ax-danger-text)]' : 'text-[var(--ax-muted)]')}>{signed(diff)}</td>
                          {hasAdjustments && <td className={cx('text-center font-semibold tabular-nums', adjustmentTone(row.adjustment))}>{row.adjustment ? signed(row.adjustment) : '—'}</td>}
                          <td className="bg-[var(--ax-accent-soft)] text-center text-base font-bold tabular-nums text-[var(--ax-text)]">{row.totalPoints < 0 ? `−${Math.abs(row.totalPoints)}` : row.totalPoints}</td>
                          <td className="text-center"><ResultPills recent={row.recent} /></td>
                        </tr>,
                      ]
                    })}
                  </tbody>
                </table>
      
                {/* Móvil */}
                <div className="mt-4 md:hidden">
                  <div className="flex items-center rounded-[10px] bg-[var(--ax-surface-sunken)] py-2 text-[11px] font-semibold uppercase tracking-[.04em] text-[var(--ax-muted)]">
                    <span className="w-7 text-center">#</span><span className="flex-1">Equipo</span><span className="w-[30px] text-center">PJ</span><span className="w-11 text-center">Dif</span><span className="w-12 text-center text-[var(--ax-accent-text)]">Pts</span>
                  </div>
                  {current.rows.map((row, index) => {
                    const qualified = index < shownZone
                    const diff = row.pointsFor - row.pointsAgainst
                    return <div key={row.team.id}>
                      {shownZone > 0 && index === shownZone && <div aria-hidden="true" className="flex items-center gap-2 py-1.5"><span className="h-px flex-1 border-t border-dashed border-[var(--ax-accent-line)]" /><span className="text-[11px] font-semibold text-[var(--ax-accent-text)]">{current.zoneLabel}</span></div>}
                      <div className={cx('flex h-16 items-center', index > 0 && index !== shownZone && 'border-t border-[var(--ax-line)]')}>
                        <span className="flex w-7 items-center gap-[7px]">
                          <span aria-hidden="true" className={cx('h-6 w-[3px] rounded-sm', qualified && 'bg-[var(--ax-accent)]')} />
                          <span className={cx('text-[13px] font-bold tabular-nums', qualified ? 'text-[var(--ax-accent-text)]' : 'text-[var(--ax-muted)]')}>{index + 1}</span>
                        </span>
                        <span className="flex min-w-0 flex-1 items-center gap-2.5">
                          <TeamCrest team={row.team} />
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold text-[var(--ax-text)]">{row.team.name}</span>
                            <span className="mt-1 flex items-center gap-2"><ResultPills recent={row.recent} size="sm" />{row.adjustment !== 0 && <span className={cx('text-[11px] font-medium', adjustmentTone(row.adjustment))}>Ajuste {signed(row.adjustment)}</span>}</span>
                          </span>
                        </span>
                        <span className="w-[30px] text-center text-sm tabular-nums text-[var(--ax-text-secondary)]">{row.played}</span>
                        <span className={cx('w-11 text-center text-[13px] font-semibold tabular-nums', diff > 0 ? 'text-[var(--ax-accent-text)]' : diff < 0 ? 'text-[var(--ax-danger-text)]' : 'text-[var(--ax-muted)]')}>{signed(diff)}</span>
                        <span className="flex h-full w-12 items-center justify-center bg-[var(--ax-accent-soft)] text-base font-bold tabular-nums text-[var(--ax-text)]">{row.totalPoints < 0 ? `−${Math.abs(row.totalPoints)}` : row.totalPoints}{row.adjustment !== 0 && <span className={cx('text-[13px]', adjustmentTone(row.adjustment))}>*</span>}</span>
                      </div>
                    </div>
                  })}
                </div>
      
                <div className="mt-4 flex flex-col gap-1.5 text-xs text-[var(--ax-muted)] md:flex-row md:flex-wrap md:gap-x-5">
                  {shownZone > 0 && <span className="inline-flex items-center gap-2"><span aria-hidden="true" className="h-2.5 w-2.5 rounded-[3px] bg-[var(--ax-accent)]" />{current.zoneLabel}</span>}
                  {current.adjustments.length > 0 && <span>Pts incluye los ajustes administrativos</span>}
                  {!current.started && <span>Sin partidos jugados: orden alfabético</span>}
                  <span>Desempate: {tiebreakLabel}</span>
                </div>
              </> : <div className="mt-5"><EmptyState icon={Table2} title="Sin equipos en esta división" description="Cuando se inscriban equipos aparecerán aquí con sus puntos." /></div>}
            </Card>
      
            <div className="grid content-start gap-5 md:grid-cols-2 xl:grid-cols-1 xl:gap-6">
              <Card labelledBy="adjustments-title" className={cx(current.adjustments.length > 0 && 'cursor-pointer transition-[border-color] hover:border-[var(--ax-accent-text)]')} onClick={() => current.adjustments.length > 0 && historyRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })} role={current.adjustments.length > 0 ? 'button' : undefined} tabIndex={current.adjustments.length > 0 ? 0 : undefined} onKeyDown={(event) => current.adjustments.length > 0 && (event.key === 'Enter' || event.key === ' ') && historyRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
                <h2 id="adjustments-title" className="font-display text-[26px] uppercase leading-none tracking-[.02em] text-[var(--ax-text)]">Ajustes de puntos</h2>
                <p className="mt-1.5 text-[13px] text-[var(--ax-muted)]">{current.adjustments.length > 0 ? 'Último ajuste · Presiona para ver el historial completo.' : 'Se suman o restan a la tabla y quedan en el historial.'}</p>
                <div className="mt-4 space-y-2">
                  {current.adjustments.length ? current.adjustments.slice(0, 1).map((item) => {
                    const team = current.rows.find((row) => row.team.name === item.team)?.team
                    return <div key={item.team} className="flex items-center gap-3 rounded-[10px] bg-[var(--ax-surface-raised)] p-3">
                      {team && <TeamCrest team={team} />}
                      <div className="min-w-0">
                        <p className={cx('truncate text-sm font-semibold', item.amount < 0 ? 'text-[var(--ax-danger-text)]' : 'text-[var(--ax-accent-text)]')}>{item.team} · {signed(item.amount)}</p>
                        {item.reason && <p className="mt-0.5 text-xs text-[var(--ax-muted)]">{item.reason}</p>}
                      </div>
                    </div>
                  }) : <p className="rounded-[10px] bg-[var(--ax-surface-raised)] p-3 text-[13px] text-[var(--ax-muted)]">Sin ajustes en esta división.</p>}
                </div>
              </Card>
            </div>
          </div>
    </>
  )
}
