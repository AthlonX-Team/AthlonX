'use client'

import { useEffect, useState } from 'react'
import { loadAccountContexts } from '../../../lib/account-contexts/utils'
import { supabase } from '../../../lib/supabase'
import { ActiveTeam, TeamUsage } from './types'

export function teamFlag(usage: TeamUsage | null, key: string) {
  return usage?.flags?.[key] === true
}
export function teamLimit(usage: TeamUsage | null, key: string): number | null | undefined {
  if (!usage) return undefined
  return usage.limits?.[key] ?? null
}
export async function loadTeamUsage(teamId: string) {
  if (!supabase) return null
  const { data } = await supabase.rpc('platform_team_usage', { p_team: teamId })
  return (data ?? null) as TeamUsage | null
}

// Equipo del contexto activo (cuenta de equipo), con el plan y el uso de sus límites.
export function useActiveTeam(): ActiveTeam {
  const [status, setStatus] = useState<ActiveTeam['status']>('cargando')
  const [team, setTeam] = useState<ActiveTeam['team']>(null)
  const [usage, setUsage] = useState<TeamUsage | null>(null)

  async function load() {
    if (!supabase) return setStatus('sin-equipo')
    const { data } = await supabase.auth.getUser()
    if (!data.user) return setStatus('sin-equipo')
    const contexts = await loadAccountContexts(data.user.id)
    const stored = window.localStorage.getItem('athlonx-active-context-id')
    const current = contexts.find((context) => context.id === stored) ?? contexts[0]
    if (current?.contextType !== 'team' || !current.teamId) return setStatus('sin-equipo')
    setTeam({ id: current.teamId, name: current.name, role: current.role })
    setUsage(await loadTeamUsage(current.teamId))
    setStatus('listo')
  }

  useEffect(() => {
    void load()
    const onChange = () => void load()
    window.addEventListener('athlonx-context-change', onChange)
    return () => window.removeEventListener('athlonx-context-change', onChange)
    // Depende solo del contexto activo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return {
    status,
    team,
    usage,
    reload: async () => {
      if (team) setUsage(await loadTeamUsage(team.id))
    },
  }
}
// Equipo elegido por la persona (sin contexto activo), con su plan. Lo usan las secciones con selector de equipo.
export function useTeamById(teamId: string | null, teamName: string): ActiveTeam {
  const [usage, setUsage] = useState<TeamUsage | null>(null)
  const [loadedId, setLoadedId] = useState<string | null>(null)

  useEffect(() => {
    if (!teamId) return
    let active = true
    void loadTeamUsage(teamId).then((value) => {
      if (!active) return
      setUsage(value)
      setLoadedId(teamId)
    })
    return () => {
      active = false
    }
  }, [teamId])

  if (!teamId) return { status: 'sin-equipo', team: null, usage: null, reload: async () => {} }
  const ready = loadedId === teamId
  return {
    status: ready ? 'listo' : 'cargando',
    team: { id: teamId, name: teamName, role: '' },
    usage: ready ? usage : null,
    reload: async () => setUsage(await loadTeamUsage(teamId)),
  }
}
export function useTeamUsage(teamId: string) {
  const [usage, setUsage] = useState<TeamUsage | null>(null)
  useEffect(() => {
    void loadTeamUsage(teamId).then(setUsage)
  }, [teamId])
  return { usage, reload: async () => setUsage(await loadTeamUsage(teamId)) }
}

// Medidores del plan del equipo (Mi equipo y Mi perfil).
