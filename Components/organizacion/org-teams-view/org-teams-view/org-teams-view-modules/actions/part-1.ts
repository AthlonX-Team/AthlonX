'use client'

import { supabase } from '../../../../../../lib/supabase'
import { OrgTeam } from '../../../utils'
import { groups } from '../../../utils'
import type { useOrgteamsviewState } from '../hooks/use-org-teams-view-state'

export function createOrgteamsviewPart1(ctx: ReturnType<typeof useOrgteamsviewState>) {
  const { organization, teams, setTeams, attendance, setMessage, attendanceOn } = ctx

  async function loadTeams() {
    if (!supabase || !organization) return
    const { data, error } = await supabase.rpc('platform_org_teams', { p_org: organization.id })
    if (error) return setMessage({ tone: 'danger', text: error.message })
    setTeams((data ?? []) as OrgTeam[])
  }
  function reportRows() {
    const pct = new Map(attendance.map((row) => [row.team_id, row.percent]))
    return teams.map((team) => [
      team.team_name,
      groups.find((g) => g.id === team.team_group)?.chip ?? '',
      team.discipline ?? '',
      team.athlonx_code ?? '',
      team.members,
      attendanceOn ? `${pct.get(team.team_id) ?? 0}%` : '',
    ])
  }
  const reportHeader = ['Equipo', 'Tipo', 'Disciplina', 'Código', 'Miembros', 'Asistencia']

  return {
    loadTeams,
    reportRows,
    reportHeader,
  }
}
