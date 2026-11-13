'use client'

import { useMemo, useState } from 'react'
import { hasFlag } from '../../../../plan-ui/utils'
import { ActiveOrganization } from '../../../../plan-ui/types'
import { Attendance, OrgTeam } from '../../../utils'
import type { createOrgteamsviewPart1 } from '../actions/part-1'

// Estado y valores derivados de org-teams-view.
export function useOrgteamsviewState({ org }: { org: ActiveOrganization }) {
  const { organization, plan, usage, reload } = org
  const [teams, setTeams] = useState<OrgTeam[]>([])
  const [attendance, setAttendance] = useState<Attendance[]>([])
  const [disciplines, setDisciplines] = useState<Array<{ value: string; label: string }>>([])
  const [logoUrl, setLogoUrl] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({ name: '', discipline: '', city: '' })
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null)
  const attendanceOn = hasFlag(plan, 'asistencia_equipos')
  const reportsOn = hasFlag(plan, 'reportes')
  const logoOn = hasFlag(plan, 'logo_reportes')
  const byGroup = useMemo(() => {
    const map = new Map<OrgTeam['team_group'], OrgTeam[]>()
    for (const team of teams) map.set(team.team_group, [...(map.get(team.team_group) ?? []), team])
    return map
  }, [teams])
  return {
    org,
    organization,
    plan,
    usage,
    reload,
    teams,
    setTeams,
    attendance,
    setAttendance,
    disciplines,
    setDisciplines,
    logoUrl,
    setLogoUrl,
    creating,
    setCreating,
    form,
    setForm,
    saving,
    setSaving,
    message,
    setMessage,
    attendanceOn,
    reportsOn,
    logoOn,
    byGroup,
  }
}

export type OrgteamsviewVm = ReturnType<typeof useOrgteamsviewState> & ReturnType<typeof createOrgteamsviewPart1>
