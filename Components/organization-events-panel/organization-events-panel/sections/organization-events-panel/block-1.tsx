import { X } from 'lucide-react'
import { Badge, CardHeader, IconButton, cx } from '../../../../mi-equipo/ui'
import { eventOptions } from '../../../utils'
import type { OrganizationeventspanelVm } from '../../_hooks/organization-events-panel-vm'
import { OrgEventTournamentForm } from './org-event-tournament-form'

// Crear evento: elige el tipo (torneo, etc.) y, si es torneo, abre el formulario correspondiente.
export function OrganizationeventspanelBlock1({ vm }: { vm: OrganizationeventspanelVm }) {
  const { onClose, selectedEvent, setSelectedEvent, isQuickEvent } = vm
  return (
    <>
      <CardHeader
        id="create-event-title"
        title="Crear evento"
        size="lg"
        actions={onClose && <IconButton icon={X} label="Cerrar" size={36} onClick={onClose} className="border-transparent" />}
      />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" role="radiogroup" aria-label="Tipo de evento">
        {eventOptions.map(({ id, title, description, icon: Icon, enabled }) => {
          const active = selectedEvent === id
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={active}
              disabled={!enabled}
              onClick={() => setSelectedEvent(id)}
              className={cx(
                'flex cursor-pointer items-start gap-3 rounded-[14px] border p-4 text-left transition-[background-color,border-color] duration-150 disabled:cursor-not-allowed',
                active ? 'border-[var(--ax-accent-line)] bg-[var(--ax-accent-soft)]' : 'border-[var(--ax-line)] hover:border-[var(--ax-line-strong)] hover:bg-[var(--ax-hover)]'
              )}
            >
              <span
                aria-hidden="true"
                className={cx(
                  'flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px]',
                  active
                    ? 'bg-[var(--ax-accent)] text-[var(--ax-on-accent)]'
                    : enabled
                      ? 'bg-[var(--ax-accent-soft)] text-[var(--ax-accent-text)]'
                      : 'bg-[var(--ax-surface-raised)] text-[var(--ax-muted)]'
                )}
              >
                <Icon size={18} />
              </span>
              <span className="min-w-0 space-y-1">
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <strong className={cx('text-sm font-semibold', enabled ? 'text-[var(--ax-text)]' : 'text-[var(--ax-text-secondary)]')}>{title}</strong>
                  {!enabled && <Badge>Próximamente</Badge>}
                </span>
                <span className="block text-[13px] leading-[18px] text-[var(--ax-muted)]">{description}</span>
              </span>
            </button>
          )
        })}
      </div>
      {(selectedEvent === 'torneo' || isQuickEvent) && <OrgEventTournamentForm vm={vm} />}
    </>
  )
}
