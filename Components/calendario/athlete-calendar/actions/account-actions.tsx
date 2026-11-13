import { supabase } from '../../../../lib/supabase'
import { loadAccountPlan } from '../../../../lib/account-plans'
import { PersonalType } from '../../personal-types-sheet/types'
import { OrgUsage } from '../types'
import type { useAthleteCalendarState } from '../use-athlete-calendar-state'

export function createAthleteAccountActions(ctx: ReturnType<typeof useAthleteCalendarState>) {
  const { filter, setDivisions, setManagedTeams, setOrgTeams, setOrgUsage, setPlan, setReminderDefaults, setTypes, setUsage, setUserId, organization, team } = ctx

  async function loadTypes() {
    if (!supabase) return
    const { data } = await supabase.rpc('personal_types_ensure')
    setTypes((data ?? []) as PersonalType[])
  }

  async function loadAccount() {
    if (!supabase) return
    const { data } = await supabase.auth.getUser()
    if (!data.user) return
    setUserId(data.user.id)
    const { data: prefs } = await supabase.from('account_preferences').select('reminder_defaults').eq('user_id', data.user.id).maybeSingle()
    setReminderDefaults((prefs?.reminder_defaults ?? {}) as Record<string, number[]>)
    void loadTypes()
    if (team) {
      setPlan(await loadAccountPlan('equipo', team.id))
      const { data: usageData } = await supabase.rpc('platform_team_usage', { p_team: team.id })
      setOrgUsage((usageData ?? null) as OrgUsage | null)
      const { data: divs } = await supabase.from('team_division_catalog').select('id, name').eq('team_id', team.id).order('created_at')
      setDivisions((divs ?? []) as Array<{ id: string; name: string }>)
      return
    }
    if (organization) {
      setPlan(await loadAccountPlan('organizacion', organization.id))
      const { data: usageData } = await supabase.rpc('platform_org_usage', { p_org: organization.id })
      setOrgUsage((usageData ?? null) as OrgUsage | null)
      const { data: teamRows } = await supabase.rpc('platform_org_teams', { p_org: organization.id })
      setOrgTeams(
        ((teamRows ?? []) as Array<{ team_id: string; team_name: string; team_group: string }>)
          .filter((team) => team.team_group !== 'vinculado')
          .map((team) => ({ id: team.team_id, name: team.team_name }))
      )
      return
    }
    setPlan(await loadAccountPlan('persona', data.user.id))
    const { data: memberships } = await supabase
      .from('team_user_memberships')
      .select('team_id, role, teams(name)')
      .eq('user_id', data.user.id)
      .eq('status', 'active')
      .in('role', ['owner', 'directivo', 'entrenador', 'staff'])
    setManagedTeams(
      ((memberships ?? []) as unknown as Array<{ team_id: string; role: string; teams: { name: string } | Array<{ name: string }> | null }>).map((m) => ({
        id: m.team_id,
        role: m.role,
        name: (Array.isArray(m.teams) ? m.teams[0]?.name : m.teams?.name) ?? 'Equipo',
      }))
    )
    const { data: count } = await supabase.rpc('calendar_personal_usage')
    setUsage(typeof count === 'number' ? count : 0)
  }

  return {
    loadTypes,
    loadAccount,
  }
}
