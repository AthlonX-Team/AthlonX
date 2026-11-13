import { formatTime } from '../../../../lib/athlete-calendar'
import { upgradeHref } from '../../../organizacion/plan-ui/utils'
import { ButtonLink } from '../../../mi-equipo/ui'
import { panelClass } from '../utils'
import type { AthleteVm } from '../vm'

export function AsideClashesCard({ vm }: { vm: AthleteVm }) {
  const { clashes, isOrg, orgFlag, plan } = vm
  return (
    <>
      {isOrg && (
        <div className={panelClass}>
          <p className="text-[11px] font-semibold uppercase tracking-[.12em] text-[var(--ax-muted)]">Choques de cancha y horario</p>
          {!orgFlag('vista_equipos') ? (
            <div className="mt-3 flex flex-col gap-2.5">
              <p className="text-[13px] text-[var(--ax-muted)]">Vista de todos los equipos · Disponible en Pro</p>
              <ButtonLink href={upgradeHref} variant="secondary">
                Mejorar plan
              </ButtonLink>
            </div>
          ) : clashes.length === 0 ? (
            <p className="mt-3 text-sm text-[var(--ax-muted)]">Sin choques en los próximos 60 días.</p>
          ) : (
            <div className="mt-3 flex flex-col gap-1.5">
              <p className="text-sm font-semibold text-[var(--ax-text)]">
                {new Date(clashes[0].second.starts_at).toLocaleDateString('es-PA', { weekday: 'short', day: 'numeric', month: 'short' })} · {formatTime(clashes[0].second.starts_at)} ·{' '}
                {clashes[0].second.location}
              </p>
              <p className="text-[13px] text-[var(--ax-muted)]">
                {clashes[0].first.title} y {clashes[0].second.title} usan la misma cancha.
              </p>
              {clashes.length > 1 && (
                <p className="text-xs text-[var(--ax-muted)]">
                  {clashes.length - 1} {clashes.length === 2 ? 'choque más' : 'choques más'}.
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </>
  )
}
