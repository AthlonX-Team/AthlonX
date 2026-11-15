'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import type { AccountRole } from '../../lib/account-contexts/types'

export type MyTeam = { id: string; name: string; city: string | null; logoUrl: string | null; discipline: string; roles: AccountRole[] }

const roleOrder: AccountRole[] = ['entrenador', 'staff', 'directivo', 'atleta']

// Equipos de la persona con todos sus cargos en cada uno: membresías activas y equipos donde está como jugador.
export function useMyTeams() {
  const [teams, setTeams] = useState<MyTeam[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    async function load() {
      if (!supabase) return setLoading(false)
      const { data: userData } = await supabase.auth.getUser()
      const userId = userData.user?.id
      if (!userId) return setLoading(false)
      const [memberships, ownPlayers] = await Promise.all([
        supabase.from('team_user_memberships').select('team_id, role, staff_position_code').eq('user_id', userId).eq('status', 'active'),
        supabase.from('players').select('id').eq('user_id', userId),
      ])
      const playerIds = (ownPlayers.data ?? []).map((row) => row.id)
      const rosterRows = playerIds.length ? (await supabase.from('team_players').select('team_id').in('player_id', playerIds)).data ?? [] : []
      const rolesByTeam = new Map<string, Set<AccountRole>>()
      const add = (teamId: string, role: AccountRole) => rolesByTeam.set(teamId, (rolesByTeam.get(teamId) ?? new Set()).add(role))
      for (const row of memberships.data ?? []) {
        const role = toRole(row.role)
        if (role) add(row.team_id, role)
        if (row.staff_position_code) add(row.team_id, 'staff')
      }
      for (const row of rosterRows) add(row.team_id, 'atleta')
      const ids = [...rolesByTeam.keys()]
      if (!ids.length) {
        if (active) setLoading(false)
        return
      }
      const [teamRows, disciplineRows] = await Promise.all([
        supabase.from('teams').select('id, name, city, logo_url, discipline_id').in('id', ids).eq('is_official', true),
        supabase.from('disciplines').select('id, name'),
      ])
      if (!active) return
      if (teamRows.error) {
        setError(teamRows.error.message)
        setLoading(false)
        return
      }
      const disciplineById = new Map((disciplineRows.data ?? []).map((row) => [row.id, row.name as string]))
      const result = (teamRows.data ?? []).map((team) => ({
        id: team.id as string,
        name: team.name as string,
        city: (team.city as string | null) ?? null,
        logoUrl: (team.logo_url as string | null) ?? null,
        discipline: disciplineById.get(team.discipline_id) ?? 'Disciplina pendiente',
        roles: roleOrder.filter((role) => rolesByTeam.get(team.id)?.has(role)),
      }))
      setTeams(result.sort((a, b) => a.name.localeCompare(b.name, 'es')))
      setLoading(false)
    }
    void load()
    return () => {
      active = false
    }
  }, [])

  return { teams, loading, error }
}

// El dueño de la cuenta de equipo se muestra como directivo.
function toRole(value: string): AccountRole | null {
  if (value === 'owner') return 'directivo'
  return roleOrder.includes(value as AccountRole) ? (value as AccountRole) : null
}
