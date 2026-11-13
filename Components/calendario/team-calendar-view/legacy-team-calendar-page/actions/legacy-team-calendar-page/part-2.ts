import { startOfDay } from '../../../utils';
import type { useLegacyteamcalendarpageState } from '../../_hooks/use-legacy-team-calendar-page-state';
import type { createLegacyteamcalendarpagePart1 } from './part-1';

export function createLegacyteamcalendarpagePart2(ctx: ReturnType<typeof useLegacyteamcalendarpageState> & ReturnType<typeof createLegacyteamcalendarpagePart1>) {
  const { teams, organizations, selectedTeamId, selectedOrganizationId, setSourceFilter, calendarScope, setMonthCursor, setSelectedEvent, setShowComposer } = ctx

  const selectedTeam = teams.find((team) => team.id === selectedTeamId) || null
  const selectedOrganization = organizations.find((organization) => organization.id === selectedOrganizationId) || null
  const canManageSelectedTeam = Boolean(
      selectedTeam
        && ['owner', 'directivo', 'entrenador', 'staff'].includes(selectedTeam.role),
    )
  const canManageSelectedOrganization = Boolean(selectedOrganization?.canManage)
  const activeSourceTeam = calendarScope.type === 'team' ? selectedTeam : null
  const activeSourceOrganization = calendarScope.type === 'organization' ? selectedOrganization : null
  const canManageSelectedSource = calendarScope.type === 'team'
      ? Boolean(activeSourceTeam && canManageSelectedTeam)
      : calendarScope.type === 'organization' && canManageSelectedOrganization
  function changeMonth(offset: number) {
      setMonthCursor((current) => new Date(current.getFullYear(), current.getMonth() + offset, 1))
    }
  function goToToday() {
      setMonthCursor(startOfDay(new Date()))
    }
  function handleSourceChange(source: string) {
      setSourceFilter(source)
      setSelectedEvent(null)
      setShowComposer(false)
    }

  return {
    selectedTeam,
    selectedOrganization,
    canManageSelectedTeam,
    canManageSelectedOrganization,
    activeSourceTeam,
    activeSourceOrganization,
    canManageSelectedSource,
    changeMonth,
    goToToday,
    handleSourceChange,
  }
}
