
import { formatTime } from '../../../../lib/athlete-calendar';
import { colorOf } from '../utils';
import { panelClass } from '../utils';
import type { AthleteVm } from '../vm';

export function AsideUpcomingCard({ vm }: { vm: AthleteVm }) {
  const { nextActivities, setSelected } = vm
  return (
    <>
            <div className={panelClass}>
              <p className="text-[11px] font-semibold uppercase tracking-[.12em] text-[var(--ax-muted)]">Próximas actividades</p>
              {nextActivities.length === 0 && <p className="mt-3 text-sm text-[var(--ax-muted)]">No tienes actividades próximas.</p>}
              <ul className="mt-3 flex flex-col gap-3">
                {nextActivities.map((item) => (
                  <li key={item.id + item.starts_at}>
                    <button type="button" onClick={() => setSelected(item)} className="flex w-full gap-3 text-left">
                      <span className="w-[3px] shrink-0 rounded-full" style={{ background: colorOf(item) }} aria-hidden="true" />
                      <span className="flex min-w-0 flex-col">
                        <span className="text-[11px] text-[var(--ax-muted)]">
                          {new Date(item.starts_at).toLocaleDateString('es-PA', { day: 'numeric', month: 'short' })} · {item.source === 'personal' ? 'Personal' : item.event_type === 'training' ? 'Entrenamiento' : item.event_type === 'match' ? 'Partido' : 'Actividad'}
                        </span>
                        <span className="truncate text-sm font-semibold text-[var(--ax-text)]">{item.title}</span>
                        <span className="text-xs text-[var(--ax-muted)]">{formatTime(item.starts_at)}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
    </>
  )
}
