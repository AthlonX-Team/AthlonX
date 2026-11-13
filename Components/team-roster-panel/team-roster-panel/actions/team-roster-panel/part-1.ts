'use client'

import { supabase } from '../../../../../lib/supabase';
import { MemberRole, RosterMember } from '../../../types';
import { groupRosterByPerson, memberKey } from '../../../utils';
import type { useTeamrosterpanelState } from '../../_hooks/use-team-roster-panel-state';

export function createTeamrosterpanelPart1(ctx: ReturnType<typeof useTeamrosterpanelState>) {
  const { teamId, roster, setRoster, setAdding, editingUserId, setEditingUserId, setMessage, setLoading } = ctx

  async function loadRoster() {
      if (!supabase || !teamId) {
        setRoster([])
        return
      }
  
      const { data, error } = await supabase.rpc('get_team_members_for_manager', {
        p_team_id: teamId,
      })
  
      if (error) {
        setMessage(error.message)
        return
      }
  
      const uniqueRoster = Array.from(
        new Map(
          ((data ?? []) as RosterMember[]).map((member) => [memberKey(member), member]),
        ).values(),
      )
      setRoster(uniqueRoster)
    }
  function startAdding() {
      setAdding((current) => !current)
      setEditingUserId(null)
      setMessage('')
    }
  async function updateRole(member: RosterMember, newRole: MemberRole, newRoleLabel: string) {
      if (!supabase || !teamId) return
  
      setLoading(true)
      setMessage('')
      const { error } = await supabase.rpc('update_team_member_role', {
        p_team_id: teamId,
        p_user_id: member.user_id,
        p_current_role: member.role,
        p_new_role: newRole,
        p_role_label: newRoleLabel,
      })
  
      if (error) {
        setMessage(error.message)
        setLoading(false)
        return
      }
  
      setEditingUserId(null)
      setMessage('El rol de la persona fue actualizado.')
      await loadRoster()
      window.dispatchEvent(new CustomEvent('athlonx-team-members-change'))
      setLoading(false)
    }
  async function removeRole(member: RosterMember) {
      if (!supabase || !teamId || member.role === 'owner') return
      const confirmed = window.confirm(`¿Seguro deseas eliminar a "${member.full_name}"?`)
      if (!confirmed) return
  
      setLoading(true)
      setMessage('')
      const { error } = await supabase.rpc('remove_team_member_role', {
        p_team_id: teamId,
        p_user_id: member.user_id,
        p_role: member.role,
      })
  
      if (error) {
        setMessage(error.message)
        setLoading(false)
        return
      }
  
      if (editingUserId === member.user_id) {
        setEditingUserId(null)
      }
      setMessage('La persona fue eliminada de ese rol.')
      await loadRoster()
      window.dispatchEvent(new CustomEvent('athlonx-team-members-change'))
      setLoading(false)
    }
  const people = groupRosterByPerson(roster)

  return {
    loadRoster,
    startAdding,
    updateRole,
    removeRole,
    people,
  }
}
