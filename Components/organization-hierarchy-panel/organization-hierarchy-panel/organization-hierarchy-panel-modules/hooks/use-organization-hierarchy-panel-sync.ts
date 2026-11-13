import { useEffect } from 'react'
import type { OrganizationhierarchypanelVm } from './use-organization-hierarchy-panel-state'

// Efectos de organization-hierarchy-panel: sincronizan con el estado y con los datos.
export function useOrganizationhierarchypanelSync(vm: OrganizationhierarchypanelVm) {
  const { rootOrganizationId, loadHierarchy } = vm
  useEffect(() => {
    void loadHierarchy()
  }, [rootOrganizationId])
}
