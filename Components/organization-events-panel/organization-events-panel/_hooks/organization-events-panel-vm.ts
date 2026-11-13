import type { useOrganizationeventspanelState } from './use-organization-events-panel-state'
import type { createOrganizationeventspanelPart1 } from '../actions/organization-events-panel/part-1'
import type { createOrganizationeventspanelPart2 } from '../actions/organization-events-panel/part-2'
import type { createOrganizationeventspanelPart3 } from '../actions/organization-events-panel/part-3'

// Objeto con estado, acciones y derivados de organization-events-panel.
export type OrganizationeventspanelVm = ReturnType<typeof useOrganizationeventspanelState> &
  ReturnType<typeof createOrganizationeventspanelPart1> &
  ReturnType<typeof createOrganizationeventspanelPart2> &
  ReturnType<typeof createOrganizationeventspanelPart3>
