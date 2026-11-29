import { Info } from 'lucide-react'
import { Button, ButtonLink, Notice, PageHeader } from '../../../mi-equipo/ui'
import type { AthleteVm } from '../vm'

export function CalendarHeader({ vm }: { vm: AthleteVm }) {
  const { exportOrg, isMgmt, isOrg, isTeam, limit, message, openNew, orgEventLimit, orgEventsUsed, orgFlag, orgUsage, plan, unlimited, usage } = vm
  return (
    <>
      <PageHeader
        title="Calendario"
        actions={
          <div className="flex flex-wrap gap-2">
            {isMgmt && orgFlag('reportes') && (
              <Button variant="secondary" onClick={() => exportOrg()}>
                Exportar PDF / CSV
              </Button>
            )}
            <Button variant="primary" onClick={openNew}>
              {isMgmt ? '+ Crear evento' : '+ Crear actividad'}
            </Button>
          </div>
        }
      />

      {message && (
        <Notice tone={message.tone === 'success' ? 'success' : 'danger'} icon={Info}>
          {message.text}
        </Notice>
      )}
      {/* Los límites del plan no se muestran mientras haya cupo; solo se avisa al llegar al tope. */}
      {!isMgmt && plan && !unlimited && usage >= limit && (
        <Notice tone="warning" icon={Info}>
          Llegaste al límite de actividades personales de este mes en tu plan {plan.name}.
        </Notice>
      )}
      {isMgmt && plan && orgUsage && orgEventLimit !== null && orgEventsUsed >= orgEventLimit && (
        <Notice
          tone="warning"
          icon={Info}
          action={
            <ButtonLink href="/mi-perfil?seccion=cuenta&mejorar=1" variant="secondary" size="sm">
              Mejorar plan
            </ButtonLink>
          }
        >
          Llegaste al límite de eventos {isTeam ? 'del equipo' : 'de la organización'} de este mes en tu plan {plan.name}.
          {isOrg && !orgFlag('vista_equipos') && ' Los eventos de tus equipos se ven desde el plan Pro.'}
        </Notice>
      )}
    </>
  )
}
