'use client'

import { supabase } from '../../../../../lib/supabase';
import { OrganizationNode } from '../../../types';
import type { useOrganizationhierarchypanelState } from '../hooks/use-organization-hierarchy-panel-state';

export function createOrganizationhierarchypanelPart1(ctx: ReturnType<typeof useOrganizationhierarchypanelState>) {
  const { rootOrganizationId, nodes, setNodes, setQuery, setOptions, selectedOrganization, setSelectedOrganization, setLoading, setSearching, setMessage } = ctx

  async function loadHierarchy() {
      if (!supabase) return
      const { data, error } = await supabase.rpc('get_organization_hierarchy', { p_root_organization_id: rootOrganizationId })
      if (error) setMessage(error.message)
      else setNodes((data ?? []) as OrganizationNode[])
    }
  async function searchOrganizations(value: string) {
      if (!supabase || value.trim().length < 2) {
        setOptions([])
        return
      }
      setSearching(true)
      const { data, error } = await supabase.rpc('search_directory', {
        p_query: value.trim(),
        p_result_type: 'organizacion',
        p_discipline_code: null,
        p_location: null,
        p_limit: 8,
      })
      setSearching(false)
      if (error) {
        setOptions([])
        setMessage(error.message)
        return
      }
      const visibleIds = new Set(nodes.map((node) => node.organization_id))
      setOptions(((data ?? []) as Array<{ entity_id: string; display_name: string; username: string | null; athlonx_code: string | null; avatar_url: string | null }>)
        .filter((organization) => !visibleIds.has(organization.entity_id) && organization.entity_id !== rootOrganizationId)
        .map((organization) => ({
          id: organization.entity_id,
          name: organization.display_name,
          username: organization.username,
          athlonx_code: organization.athlonx_code,
          logo_url: organization.avatar_url,
        })))
    }
  async function sendOrganizationInvitation() {
      if (!supabase || !selectedOrganization) {
        setMessage('Selecciona una organización para enviar la invitación.')
        return
      }
      setLoading(true)
      setMessage('')
      const { error } = await supabase.rpc('create_affiliation_request', {
        p_target_user_id: null,
        p_source_organization_id: rootOrganizationId,
        p_source_team_id: null,
        p_target_organization_id: selectedOrganization.id,
        p_role: null,
        p_role_label: null,
        p_relationship_type: 'supervisa',
        p_discipline_id: null,
        p_modality_id: null,
        p_target_team_id: null,
      })
      setLoading(false)
      if (error) return setMessage(error.message)
      setSelectedOrganization(null)
      setOptions([])
      setQuery('')
      setMessage('Invitación enviada. La organización deberá aceptarla para aparecer en esta jerarquía.')
    }
  const ordered = [...nodes.filter((node) => node.depth === 0), ...nodes.filter((node) => node.depth > 0)]

  return {
    loadHierarchy,
    searchOrganizations,
    sendOrganizationInvitation,
    ordered,
  }
}
