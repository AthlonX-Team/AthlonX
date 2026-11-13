
import { formatTime } from '../../../../lib/athlete-calendar';
import { panelClass } from '../utils';
import type { AthleteVm } from '../vm';

export function AsideSummaryCard({ vm }: { vm: AthleteVm }) {
  const { daysLeft, nextMatch } = vm
  return (
    <>
            <div className={panelClass}>
              <p className="text-[11px] font-semibold uppercase tracking-[.12em] text-[var(--ax-muted)]">Próximo partido</p>
              <p className="mt-3 font-display text-[36px] uppercase leading-none text-[var(--ax-text)]">{nextMatch ? nextMatch.title : 'Sin partidos'}</p>
              {nextMatch && (
                <>
                  <p className="mt-3 text-sm text-[var(--ax-muted)]">
                    {new Date(nextMatch.starts_at).toLocaleDateString('es-PA', { weekday: 'long', day: 'numeric', month: 'short' })} · {formatTime(nextMatch.starts_at)}
                    {nextMatch.location ? ` · ${nextMatch.location}` : ''}
                  </p>
                  <p className="mt-2 text-sm font-semibold text-[var(--ax-accent-text)]">{daysLeft === 0 ? 'Hoy' : `Faltan ${daysLeft} ${daysLeft === 1 ? 'día' : 'días'}`}</p>
                </>
              )}
            </div>
    </>
  )
}
