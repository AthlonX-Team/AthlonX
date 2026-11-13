'use client'

import { supabase } from '../../../../../../lib/supabase';
import { OrgTeam } from '../../../types';
import { groups } from '../../../utils';
import type { useOrgteamsviewState } from '../../_hooks/use-org-teams-view-state';

export function createOrgteamsviewPart1(ctx: ReturnType<typeof useOrgteamsviewState>) {
  const { organization, usage, reload, teams, setTeams, attendance, setCreating, form, setForm, setSaving, setMessage, attendanceOn } = ctx

  async function loadTeams() {
      if (!supabase || !organization) return
      const { data, error } = await supabase.rpc('platform_org_teams', { p_org: organization.id })
      if (error) return setMessage({ tone: 'danger', text: error.message })
      setTeams((data ?? []) as OrgTeam[])
    }
  const ownLimit = usage ? (usage.limits?.equipos_propios ?? null) : undefined
  const ownUsed = usage?.usage?.equipos_propios ?? 0
  const ownAtLimit = ownLimit !== null && ownLimit !== undefined && ownUsed >= ownLimit
  async function createTeam() {
      if (!supabase || !organization) return
      if (form.name.trim().length < 2) return setMessage({ tone: 'danger', text: 'El equipo necesita un nombre.' })
      if (!form.discipline) return setMessage({ tone: 'danger', text: 'Elige la disciplina del equipo.' })
      setSaving(true)
      const { error } = await supabase.rpc('org_create_team', { p_org: organization.id, p_name: form.name.trim(), p_discipline: form.discipline, p_city: form.city })
      setSaving(false)
      if (error) return setMessage({ tone: 'danger', text: error.message })
      setCreating(false)
      setForm({ name: '', discipline: '', city: '' })
      setMessage({ tone: 'success', text: 'Equipo creado.' })
      await loadTeams()
      await reload()
    }
  function reportRows() {
      const pct = new Map(attendance.map((row) => [row.team_id, row.percent]))
      return teams.map((team) => [team.team_name, groups.find((g) => g.id === team.team_group)?.chip ?? '', team.discipline ?? '', team.athlonx_code ?? '', team.members, attendanceOn ? `${pct.get(team.team_id) ?? 0}%` : ''])
    }
  const reportHeader = ['Equipo', 'Tipo', 'Disciplina', 'Código', 'Miembros', 'Asistencia']

  return {
    loadTeams,
    ownLimit,
    ownUsed,
    ownAtLimit,
    createTeam,
    reportRows,
    reportHeader,
  }
}
