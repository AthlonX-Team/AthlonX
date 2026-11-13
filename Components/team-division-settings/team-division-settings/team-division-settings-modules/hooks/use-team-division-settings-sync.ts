import { useEffect } from 'react';
import type { TeamdivisionsettingsVm } from './team-division-settings-vm';

// Efectos de team-division-settings: sincronizan con el estado y con los datos.
export function useTeamdivisionsettingsSync(vm: TeamdivisionsettingsVm) {
  const { teamId, members, loadData } = vm
  useEffect(() => {
      void loadData()
      const refreshMembers = () => void loadData()
      window.addEventListener('athlonx-team-members-change', refreshMembers)
      return () => window.removeEventListener('athlonx-team-members-change', refreshMembers)
    }, [teamId])
}
