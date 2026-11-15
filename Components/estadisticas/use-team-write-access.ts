'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'

// Cargos de staff que gestionan tests y medidas (el utilero no). Igual que is_team_test_manager en la base.
const testStaffCodes = ['logistica', 'preparador_fisico', 'analista', 'medico', 'fisioterapeuta']

// ¿Puede esta persona gestionar tests del equipo? Mira todos sus cargos activos en el equipo:
// owner, entrenador, directivo o staff con uno de los cargos de arriba.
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
      setCanManage(rows.some((row) => ['owner', 'entrenador', 'directivo'].includes(row.role) || testStaffCodes.includes(row.staff_position_code ?? '')))
      setLoaded(true)
    }
    void check()
    return () => {
      active = false
    }
  }, [teamId])

  return { canManage, loaded }
}
