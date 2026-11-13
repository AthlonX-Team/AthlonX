'use client'

import { useEffect } from 'react';
import { supabase } from '../../../../lib/supabase';
import { Discipline } from '../../types';
import type { TeamprofilesettingsVm } from './team-profile-settings-vm';

// Efectos de team-profile-settings: sincronizan con el estado y con los datos.
export function useTeamprofilesettingsSync(vm: TeamprofilesettingsVm) {
  const { teamId, setForm, disciplines, setDisciplines, setLoading, setMessage } = vm
  useEffect(() => {
      async function loadProfile() {
        if (!supabase || !teamId) {
          setLoading(false)
          return
        }
  
        const [{ data: team, error: teamError }, { data: disciplineRows }] = await Promise.all([
          supabase
            .from('teams')
            .select(
              'name, description, logo_url, country, city, contact_email, contact_phone, website_url, handle, athlonx_code, discipline_id, is_public',
            )
            .eq('id', teamId)
            .maybeSingle(),
          supabase
            .from('disciplines')
            .select('id, name, code')
            .eq('is_active', true)
            .order('name'),
        ])
  
        setLoading(false)
  
        if (teamError) {
          setMessage(teamError.message)
          return
        }
  
        if (!team) {
          setMessage('No se encontró el perfil del equipo.')
          return
        }
  
        setForm({
          name: team.name || '',
          description: team.description || '',
          logo_url: team.logo_url || '',
          country: team.country || '',
          city: team.city || '',
          contact_email: team.contact_email || '',
          contact_phone: team.contact_phone || '',
          website_url: team.website_url || '',
          handle: team.handle || '',
          athlonx_code: team.athlonx_code || '',
          discipline_id: team.discipline_id || '',
          is_public: team.is_public ?? true,
        })
        setDisciplines((disciplineRows ?? []) as Discipline[])
      }
  
      void loadProfile()
    }, [teamId])
}
