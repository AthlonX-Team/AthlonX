'use client'

import { useEffect } from 'react';
import type { TeamrosterpanelVm } from './team-roster-panel-vm';

// Efectos de team-roster-panel: sincronizan con el estado y con los datos.
export function useTeamrosterpanelSync(vm: TeamrosterpanelVm) {
  const { teamId, setAdding, setEditingUserId, loadRoster } = vm
  useEffect(() => {
      void loadRoster()
  
      const refreshMembers = () => void loadRoster()
      const openMemberEditor = (event: Event) => {
        const detail = (event as CustomEvent<{ teamId?: string; userId?: string }>).detail
        if (detail?.teamId === teamId && detail.userId) {
          setAdding(false)
          setEditingUserId(detail.userId)
        }
      }
  
      window.addEventListener('athlonx-team-members-change', refreshMembers)
      window.addEventListener('athlonx-team-members-edit', openMemberEditor)
      return () => {
        window.removeEventListener('athlonx-team-members-change', refreshMembers)
        window.removeEventListener('athlonx-team-members-edit', openMemberEditor)
      }
    }, [teamId])
}
