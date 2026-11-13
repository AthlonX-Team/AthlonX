import { Card, cx } from '../../../../../mi-equipo/ui'
import { signed } from '../../../../../../lib/standings-print'
import { TeamCrest } from '../../../team-crest'
import type { StandingssectionVm } from '../../_hooks/standings-section-vm'

export function StandingssectionSection3({ vm }: { vm: StandingssectionVm }) {
  const { teams, selectedDivisionId, adjustmentHistory, historyRef, current } = vm
  return (
    <>
      {current.playoffZone > 0 && (
        <Card labelledBy="bracket-title" className="mt-5 sm:p-6">
          <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-accent-text)]">Fase final · {current.divisionName}</p>
          <h2 id="bracket-title" className="mt-1 font-display text-[26px] uppercase leading-none tracking-[.02em] text-[var(--ax-text)]">
            Llave de campeonato
          </h2>
          <p className="mt-1.5 text-[13px] text-[var(--ax-muted)]">
            {current.leagueDone
               ? 'Fase de liga terminada · la llave se actualiza con cada resultado.'
               : 'Se arma con la tabla final de la liga. Los lugares son provisionales hasta terminar la fase.'}
          </p>
          <div className={cx('mt-5 grid gap-4', current.playoffZone === 8 ? 'lg:grid-cols-5' : current.playoffZone === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3')}>
            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-muted)]">Clasificados</p>
              {current.seeds.map((seed, index) => (
                <div key={seed.name} className="flex items-center gap-2 rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] px-3 py-2.5">
                  <span className="rounded-[6px] border border-[var(--ax-line)] bg-[var(--ax-surface)] px-1.5 py-0.5 text-[11px] font-bold text-[var(--ax-accent-text)]">{index + 1}.º</span>
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold text-[var(--ax-text)]">{seed.name}</span>
                  {seed.points !== null && <span className="text-xs font-bold text-[var(--ax-muted)]">{seed.points} pts</span>}
                </div>
              ))}
            </div>
            {current.playoffZone === 8 && (
              <div className="space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-muted)]">Cuartos</p>
                {current.quarters.map((quarter, index) => (
                  <div key={index} className="rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-[.1em] text-[var(--ax-muted)]">Cuarto {index + 1}</span>
                      <span className={cx('text-[11px] font-semibold', quarter.finished ? 'text-[var(--ax-accent-text)]' : 'text-amber-300')}>{quarter.finished ? 'Finalizado' : 'Por jugar'}</span>
                    </div>
                    {[quarter.left, quarter.right].map((team) => (
                      <div
                        key={team.name}
                        className={cx('mt-2 flex items-center justify-between gap-2 text-sm font-semibold', quarter.winner === team.name ? 'text-[var(--ax-accent-text)]' : 'text-[var(--ax-text)]')}
                      >
                        <span className="truncate">{team.name}</span>
                        <span className="tabular-nums">{team.score ?? '—'}</span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
            {(current.playoffZone === 4 || current.playoffZone === 8) && (
              <div className="space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-muted)]">Semifinales</p>
                {current.semis.map((semi, index) => (
                  <div key={index} className="rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-[.1em] text-[var(--ax-muted)]">Semifinal {index + 1}</span>
                      <span className={cx('text-[11px] font-semibold', semi.finished ? 'text-[var(--ax-accent-text)]' : 'text-amber-300')}>{semi.finished ? 'Finalizada' : 'Por jugar'}</span>
                    </div>
                    {[semi.left, semi.right].map((team) => (
                      <div
                        key={team.name}
                        className={cx('mt-2 flex items-center justify-between gap-2 text-sm font-semibold', semi.winner === team.name ? 'text-[var(--ax-accent-text)]' : 'text-[var(--ax-text)]')}
                      >
                        <span className="truncate">{team.name}</span>
                        <span className="tabular-nums">{team.score ?? '—'}</span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-muted)]">Final</p>
              <div className="rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-3">
                {[current.final.left, current.final.right].map((team) => (
                  <div
                    key={team.name}
                    className={cx(
                      'flex items-center justify-between gap-2 text-sm font-semibold',
                      current.final.winner === team.name ? 'text-[var(--ax-accent-text)]' : team.name === 'Por definir' ? 'text-[var(--ax-muted)]' : 'text-[var(--ax-text)]'
                    )}
                  >
                    <span className="truncate">{team.name}</span>
                    <span className="tabular-nums">{team.score ?? '—'}</span>
                  </div>
                ))}
                <span className={cx('mt-2 inline-block text-[11px] font-semibold', current.final.finished ? 'text-[var(--ax-accent-text)]' : 'text-amber-300')}>
                  {current.final.finished ? 'Finalizada' : 'Pendiente'}
                </span>
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[var(--ax-muted)]">Campeón</p>
              <div className="rounded-[14px] border border-[var(--ax-accent-line)] bg-[var(--ax-accent)]/10 p-4">
                <p className="font-display text-[26px] uppercase leading-none text-[var(--ax-text)]">{current.champion ?? 'Por definir'}</p>
                <p className="mt-2 text-[12px] text-[var(--ax-muted)]">{current.champion ? 'Ganó la final' : 'Se confirma al jugar la final'}</p>
              </div>
            </div>
          </div>
        </Card>
      )}
      {adjustmentHistory.filter((h) => h.division_id === selectedDivisionId).length > 0 && (
        <div ref={historyRef} className="pt-6">
          <Card labelledBy="history-title">
            <h2 id="history-title" className="font-display text-[26px] uppercase leading-none tracking-[.02em] text-[var(--ax-text)]">
              Historial de ajustes
            </h2>
            <p className="mt-1.5 text-[13px] text-[var(--ax-muted)]">Todos los ajustes realizados en esta división, en orden cronológico inverso.</p>
            <div className="mt-4 divide-y divide-[var(--ax-line)]">
              {adjustmentHistory
                .filter((h) => h.division_id === selectedDivisionId)
                .map((item) => {
                  const team = teams.find((t) => t.id === item.team_id)
                  return (
                    <div key={item.id} className="flex items-start gap-3 py-3">
                      {team && <TeamCrest team={team} />}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <p className="truncate text-sm font-semibold text-[var(--ax-text)]">{team?.name || '?'}</p>
                          <p className={cx('shrink-0 text-sm font-bold tabular-nums', item.points_adjustment < 0 ? 'text-[var(--ax-danger-text)]' : 'text-[var(--ax-accent-text)]')}>
                            {signed(item.points_adjustment)}
                          </p>
                        </div>
                        {item.reason && <p className="mt-0.5 text-xs text-[var(--ax-muted)]">{item.reason}</p>}
                        <p className="mt-0.5 text-[11px] text-[var(--ax-muted)]">
                          {new Intl.DateTimeFormat('es-PA', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(item.created_at))}
                        </p>
                      </div>
                    </div>
                  )
                })}
            </div>
          </Card>
        </div>
      )}
    </>
  )
}
