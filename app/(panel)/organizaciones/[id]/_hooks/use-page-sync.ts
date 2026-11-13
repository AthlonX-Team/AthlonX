'use client'

import { useEffect } from 'react';
import { supabase } from '../../../../../lib/supabase';
import { OrganizationPayload } from '../_components/types';
import { pickRandom, shuffle } from '../_components/utils';
import type { PageVm } from './page-vm';

// Efectos de page: sincronizan con el estado y con los datos.
export function usePageSync(vm: PageVm) {
  const { params, data, setData, setLoading, error, setError, setWatermark, setFeaturedTeams } = vm
  useEffect(() => {
      async function loadOrganization() {
        if (!supabase || !params.id) {
          setError('No se pudo identificar la organización.')
          setLoading(false)
          return
        }
        const { data: response, error: organizationError } = await supabase.rpc('get_public_organization_profile', { p_organization_id: params.id })
        if (organizationError) {
          setError(organizationError.message)
          setLoading(false)
          return
        }
        const payload = response as OrganizationPayload
        // Aleatorio en cada visita (solo en el cliente, para evitar diferencias de hidratación).
        const randomDiscipline = pickRandom(payload.disciplines ?? [])
        setWatermark(randomDiscipline ? randomDiscipline.name : null)
        setFeaturedTeams(shuffle(payload.teams ?? []).slice(0, 3))
        setData(payload)
        setLoading(false)
        if (!payload.organization) setError('Esta organización no está disponible.')
      }
      void loadOrganization()
    }, [params.id])
}
