import { ReactNode } from 'react'
import { FieldLabel, cx, inputClass } from '../../../../mi-equipo/ui'
import type { useOrganizationeventspanelState } from '../../_hooks/use-organization-events-panel-state'
import type { createOrganizationeventspanelPart1 } from './part-1'
import type { createOrganizationeventspanelPart2 } from './part-2'

export function createOrganizationeventspanelPart3(
  ctx: ReturnType<typeof useOrganizationeventspanelState> & ReturnType<typeof createOrganizationeventspanelPart1> & ReturnType<typeof createOrganizationeventspanelPart2>
) {
  const { selectedEvent } = ctx

  const field = (label: string, input: ReactNode, className?: string) => (
    <label className={cx('block min-w-0', className)}>
      <FieldLabel>{label}</FieldLabel>
      {input}
    </label>
  )
  const numberInput = (value: string, onChange: (value: string) => void, min: string, max?: string) => (
    <input required type="number" min={min} max={max} value={value} onChange={(event) => onChange(event.target.value)} className={inputClass} />
  )
  const isQuickEvent = selectedEvent === 'torneo-rapido'
  const thisYear = new Date().getFullYear()
  const dateLimits = { min: `${thisYear - 1}-01-01`, max: `${thisYear + 3}-12-31` }

  return {
    field,
    numberInput,
    isQuickEvent,
    thisYear,
    dateLimits,
  }
}
