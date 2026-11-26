'use client'

import { useEffect } from 'react'
import { supabase } from '../../../../../lib/supabase'
import { TeamDivision, TeamPayload } from '../_components/types'
import type { usePageState } from './use-page-state'

// Efectos de page: sincronizan con el estado y con los datos.
// Solo usa el estado (no los derivados de createPagePart1), así puede llamarse antes de que lleguen los datos.
export function usePageSync(vm: ReturnType<typeof usePageState>) {
  const { params, setTeam, setLabels, setPlayers, setDivisions, setTournaments, setWatermark, setLoading, error, setError } = vm
  useEffect(() => {
    async function loadTeam() {
      if (!supabase || !params.id) {
        setError('No se pudo identificar el equipo.')
        setLoading(false)
        return
      }
      const [{ data: response, error: teamError }, { data: divisionResponse, error: divisionError }] = await Promise.all([
        supabase.rpc('get_public_team_profile', { p_team_id: params.id }),
        supabase.rpc('get_public_team_divisions', { p_team_id: params.id }),
      ])
      if (teamError) {
        setError(teamError.message)
        setLoading(false)
        return
      }
      const payload = response as TeamPayload
      if (!payload.team) {
        setError('Este equipo no está disponible.')
        setLoading(false)
        return
      }
      setTeam(payload.team)
      setLabels(payload.labels ?? [])
      setPlayers(payload.players ?? [])
      setTournaments(payload.tournaments ?? [])
      setDivisions(!divisionError && Array.isArray(divisionResponse) ? (divisionResponse as TeamDivision[]) : [])
      // La disciplina del equipo es la marca de agua; se oculta si no tiene disciplina.
      setWatermark(payload.team.discipline?.name ?? null)
      setLoading(false)
    }
    void loadTeam()
  }, [params.id])
}
