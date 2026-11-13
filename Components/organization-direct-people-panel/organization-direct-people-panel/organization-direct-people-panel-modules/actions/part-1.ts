'use client'

import { supabase } from '../../../../../lib/supabase';
import { DirectPerson } from '../../../types';
import type { useOrganizationdirectpeoplepanelState } from '../hooks/use-organization-direct-people-panel-state';

export function createOrganizationdirectpeoplepanelPart1(ctx: ReturnType<typeof useOrganizationdirectpeoplepanelState>) {
  const { organizationId, onChanged, setProfiles, people, setPeople, setQuery, selectedProfile, setSelectedProfile, setMessage, setLoading, setSearching } = ctx

  async function loadPeople() {
      if (!supabase || !organizationId) return
      const { data, error } = await supabase.rpc('get_organization_direct_people', { p_organization_id: organizationId, p_query: null })
      if (error) setMessage(error.message)
      else setPeople((data ?? []) as DirectPerson[])
    }
  async function searchProfiles(value: string) {
      if (!supabase || value.trim().length < 2) {
        setProfiles([])
        return
      }
      setSearching(true)
      const { data, error } = await supabase.rpc('search_directory', {
        p_query: value.trim(),
        p_result_type: 'persona',
        p_discipline_code: null,
        p_location: null,
        p_limit: 8,
      })
      setSearching(false)
      if (error) {
        setProfiles([])
        setMessage(error.message)
        return
      }
      const directIds = new Set(people.map((person) => person.user_id))
      setProfiles(((data ?? []) as Array<{ entity_id: string; display_name: string; username: string | null; athlonx_code: string | null; avatar_url: string | null }>)
        .filter((profile) => !directIds.has(profile.entity_id))
        .map((profile) => ({
          id: profile.entity_id,
          full_name: profile.display_name,
          username: profile.username,
          athlonx_code: profile.athlonx_code,
          avatar_url: profile.avatar_url,
        })))
    }
  async function sendRequest() {
      if (!supabase || !organizationId || !selectedProfile) {
        setMessage('Selecciona una persona para enviar la invitación.')
        return
      }
      setLoading(true)
      setMessage('')
      const { error } = await supabase.rpc('create_affiliation_request', {
        p_target_user_id: selectedProfile.id,
        p_target_organization_id: null,
        p_source_organization_id: organizationId,
        p_source_team_id: null,
        p_role: 'staff',
        p_role_label: 'Miembro de organización',
        p_relationship_type: null,
        p_discipline_id: null,
        p_modality_id: null,
        p_target_team_id: null,
      })
      setLoading(false)
      if (error) return setMessage(error.message)
      setSelectedProfile(null)
      setProfiles([])
      setQuery('')
      setMessage('Invitación enviada. La persona deberá aceptarla desde sus notificaciones.')
      onChanged?.()
    }

  return {
    loadPeople,
    searchProfiles,
    sendRequest,
  }
}
