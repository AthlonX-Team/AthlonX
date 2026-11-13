import { useEffect } from 'react'
import type { OrganizationdirectpeoplepanelVm } from './use-organization-direct-people-panel-state'

// Efectos de organization-direct-people-panel: sincronizan con el estado y con los datos.
export function useOrganizationdirectpeoplepanelSync(vm: OrganizationdirectpeoplepanelVm) {
  const { organizationId, loadPeople } = vm
  useEffect(() => {
    void loadPeople()
  }, [organizationId])
}
