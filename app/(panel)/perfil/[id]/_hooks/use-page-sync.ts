'use client'

import { useEffect } from 'react'
import { supabase } from '../../../../../lib/supabase'
import { PersonaPayload, TeamAffiliation } from '../_components/types'
import { normalizePayload, pickRandom } from '../_components/utils'
import type { usePageState } from './use-page-state'

// Efectos de page: sincronizan con el estado y con los datos.
// Solo usa el estado (no los derivados de createPagePart1), así puede llamarse antes de que lleguen los datos.
export function usePageSync(vm: ReturnType<typeof usePageState>) {
  const { params, data, setData, setWatermark, setLoading, error, setError } = vm
  useEffect(() => {
    async function loadPersonaProfile() {
      if (!supabase || !params.id) {
        setError('No se pudo identificar el perfil.')
        setLoading(false)
        return
      }
      const { data: response, error: profileError } = await supabase.rpc('get_public_persona_profile', { p_profile_id: params.id })
      if (profileError) {
        setError(profileError.message)
        setLoading(false)
        return
      }
      let payload = normalizePayload(response as Partial<PersonaPayload>)
      // Compatibilidad: si el id corresponde a un jugador, se usa su perfil público.
      if (!payload.profile) {
        const { data: playerResponse, error: playerError } = await supabase.rpc('get_public_player_profile', { p_player_id: params.id })
        if (playerError) {
          setError(playerError.message)
          setLoading(false)
          return
        }
        payload = normalizePayload(playerResponse as Partial<PersonaPayload> & { team_affiliations?: TeamAffiliation[] })
      }
      // La disciplina de la marca de agua se elige al azar; se oculta si la persona no tiene disciplinas.
      setWatermark(pickRandom(payload.disciplines)?.name ?? null)
      setData(payload)
      setLoading(false)
    }
    void loadPersonaProfile()
  }, [params.id])
}
