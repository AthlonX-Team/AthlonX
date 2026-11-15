'use client'

import { useEffect, useState } from 'react'
import { loadAccountPlan, planLimit } from '../../../lib/account-plans'
import { supabase } from '../../../lib/supabase'
import { loadManagedTeams } from '../../../lib/team-access'

export type CoachLimit = { status: 'cargando' | 'permitido' | 'bloqueado'; limit: number }

// Límite de equipos a cargo del plan del entrenador (equipos_entrenador): Free 1, Entrenador Pro y Pro Completo 3.
// Los equipos que pasan del límite (en el orden de loadManagedTeams) se ven, pero no se gestionan.
export function useCoachLimit(teamId: string, coach: boolean): CoachLimit {
  const [result, setResult] = useState<CoachLimit & { teamId: string }>({ status: 'cargando', limit: 1, teamId: '' })

  useEffect(() => {
    if (!coach) return
    let active = true
    async function load() {
      const { data } = supabase ? await supabase.auth.getUser() : { data: { user: null } }
      if (!data.user) {
        if (active) setResult({ status: 'bloqueado', limit: 0, teamId })
        return
      }
      const [managed, plan] = await Promise.all([loadManagedTeams(data.user.id), loadAccountPlan('persona', data.user.id).catch(() => null)])
      if (!active) return
      const rawLimit = planLimit(plan, 'equipos_entrenador')
      const limit = rawLimit === undefined ? 1 : rawLimit
      const coached = managed.filter((team) => team.role === 'entrenador')
      const allowed = limit === null || coached.slice(0, limit).some((team) => team.id === teamId)
      setResult({ status: allowed ? 'permitido' : 'bloqueado', limit: limit ?? coached.length, teamId })
    }
    void load()
    return () => {
      active = false
    }
  }, [teamId, coach])

  if (!coach) return { status: 'bloqueado', limit: 0 }
  return result.teamId === teamId ? { status: result.status, limit: result.limit } : { status: 'cargando', limit: 1 }
}
