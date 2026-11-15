'use client'

import { useCallback, useEffect, useState } from 'react'
import type { AccountRole } from '../../../lib/account-contexts/types'
import type { FeedItem } from '../../../lib/athlete-calendar'
import { supabase } from '../../../lib/supabase'
import { loadTeamUsage } from '../../equipo/team-plan/utils'
import type { TeamUsage } from '../../equipo/team-plan/types'

export type Attendance = 'voy' | 'tal_vez' | 'no_voy'
export type TeamFee = { fee: number; status: string; pending_months: number }
export type TeamHealth = { injured: number; available: number; total: number }

const healthCodes = ['medico', 'fisioterapeuta']

// Resumen de un equipo para la vista unificada: lo que cada cargo de la persona necesita ver.
export function useTeamOverview(teamId: string, roles: AccountRole[]) {
  const [players, setPlayers] = useState<number | null>(null)
  const [activities, setActivities] = useState<FeedItem[]>([])
  const [fee, setFee] = useState<TeamFee | null>(null)
  const [plan, setPlan] = useState<TeamUsage | null>(null)
  const [health, setHealth] = useState<TeamHealth | null>(null)
  const [staffCode, setStaffCode] = useState<string | null>(null)
  const [error, setError] = useState('')
  const rolesKey = roles.join(',')

  const load = useCallback(async () => {
    if (!supabase) return
    const { data: userData } = await supabase.auth.getUser()
    const userId = userData.user?.id
    if (!userId) return
    const now = new Date()
    const to = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)
    const [roster, feed, membership] = await Promise.all([
      supabase.from('team_players').select('player_id', { count: 'exact', head: true }).eq('team_id', teamId),
      supabase.rpc('calendar_my_feed', { p_from: now.toISOString(), p_to: to.toISOString() }),
      supabase.from('team_user_memberships').select('role, staff_position_code').eq('team_id', teamId).eq('user_id', userId).eq('status', 'active'),
    ])
    if (feed.error) setError(feed.error.message)
    setPlayers(roster.count ?? null)
    const teamItems = ((feed.data ?? []) as FeedItem[]).filter((item) => item.source === 'team' && item.owner_id === teamId)
    setActivities(teamItems.sort((a, b) => (a.starts_at < b.starts_at ? -1 : 1)).slice(0, 3))
    const rows = membership.data ?? []
    const code = rows.find((row) => row.staff_position_code)?.staff_position_code ?? null
    setStaffCode(code)
    const has = (role: AccountRole) => rolesKey.split(',').includes(role)
    if (has('atleta')) {
      const month = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10)
      const { data } = await supabase.rpc('team_my_fee', { p_team: teamId, p_month: month })
      setFee(((data as TeamFee[] | null) ?? [])[0] ?? null)
    }
    if (has('directivo')) setPlan(await loadTeamUsage(teamId))
    const isCoach = rows.some((row) => ['entrenador', 'owner'].includes(row.role))
    if (isCoach || healthCodes.includes(code ?? '')) {
      const { data } = await supabase.rpc('team_players_health', { p_team: teamId })
      const list = (data ?? []) as Array<{ shared: boolean; injuries: number; availability: string }>
      setHealth({ injured: list.filter((row) => row.shared && row.injuries > 0).length, available: list.filter((row) => row.availability === 'disponible').length, total: list.length })
    }
  }, [teamId, rolesKey])

  useEffect(() => {
    void load()
  }, [load])

  async function respond(item: FeedItem, response: Attendance) {
    if (!supabase) return
    const { error: rpcError } = await supabase.rpc('calendar_set_attendance', { p_source: item.source, p_event_id: item.id, p_response: response })
    if (rpcError) return setError(rpcError.message)
    setActivities((current) => current.map((row) => (row.id === item.id && row.starts_at === item.starts_at ? { ...row, my_response: response } : row)))
  }

  return { players, activities, fee, plan, health, staffCode, error, respond }
}
