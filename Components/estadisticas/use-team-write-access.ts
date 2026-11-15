'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'

// ¿Puede esta persona registrar datos del equipo? Mira todos sus cargos activos en el equipo,
// no solo el del contexto activo: un atleta que también es entrenador sí puede medir.
export function useTeamWriteAccess(teamId: string) {
  const [canManage, setCanManage] = useState(false)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    let active = true
    async function check() {
      if (!supabase) return
      const { data: userData } = await supabase.auth.getUser()
      if (!userData.user) return setLoaded(true)
      const { data, error } = await supabase
        .from('team_user_memberships')
        .select('role, staff_position_code')
        .eq('team_id', teamId)
        .eq('user_id', userData.user.id)
        .eq('status', 'active')
      if (!active) return
      const rows = error ? [] : (data ?? [])
      setCanManage(rows.some((row) => ['owner', 'entrenador'].includes(row.role) || Boolean(row.staff_position_code)))
      setLoaded(true)
    }
    void check()
    return () => {
      active = false
    }
  }, [teamId])

  return { canManage, loaded }
}
