'use client'

import { supabase } from '../../../../../lib/supabase';
import { DivisionMember, TeamDivision, TeamPlayer } from '../../../types';
import { DIVISION_OPTIONS } from '../../../utils';
import type { useTeamdivisionsettingsState } from '../hooks/use-team-division-settings-state';

export function createTeamdivisionsettingsPart1(ctx: ReturnType<typeof useTeamdivisionsettingsState>) {
  const { teamId, divisions, setDivisions, players, setPlayers, setMembers, selectedDivisionId, setSelectedDivisionId, setEditing, setShowDivisionOptions, setShowPlayerForm, setShowStaffForm, setLoading, saving, setSaving, dirty, setDirty, setMessage } = ctx

  async function loadData(preferredDivisionName?: string) {
      if (!supabase || !teamId) return false
  
      setLoading(true)
      const [{ data, error }, playerResult, { data: memberData, error: memberError }] = await Promise.all([
        // The AthlonX code is optional until the division-code migration is applied.
        // Loading the division identity must not block saving the division itself.
        supabase.from('team_division_catalog').select('id, name').eq('team_id', teamId).order('name'),
        supabase.from('team_players').select('player_id, division_id, players(id, user_id, full_name, shirt_number, position, photo_url)').eq('team_id', teamId),
        supabase.rpc('get_team_members_for_manager', { p_team_id: teamId }),
      ])
  
      let playerData = playerResult.data
      let playerError = playerResult.error
      if (playerError?.message.toLowerCase().includes('team_players.division_id')) {
        const fallback = await supabase.from('team_players').select('player_id, players(id, user_id, full_name, shirt_number, position, photo_url)').eq('team_id', teamId)
        playerData = fallback.data ? fallback.data.map((row) => ({ ...row, division_id: null })) : null
        playerError = fallback.error
      }
      setLoading(false)
  
      if (error || playerError) {
        setMessage(error?.message || playerError?.message || memberError?.message || 'No se pudo cargar la plantilla.')
        return false
      }
  
      const availableNames = new Set(DIVISION_OPTIONS.map((division) => division.value.toLowerCase()))
      const nextDivisions = ((data ?? []) as TeamDivision[]).filter((division) => availableNames.has(division.name.trim().toLowerCase()))
      const nextPlayers = ((playerData ?? []) as Array<{ player_id: string; division_id: string | null; players: TeamPlayer['player'] | TeamPlayer['player'][] | null }>)
        .map((row) => ({ player_id: row.player_id, division_id: row.division_id, player: Array.isArray(row.players) ? row.players[0] : row.players }))
        .filter((row): row is TeamPlayer => Boolean(row.player))
      const nextMembers = ((memberData ?? []) as DivisionMember[]).filter((member) => member.role !== 'owner' && member.role !== 'directivo')
  
      setDivisions(nextDivisions)
      setPlayers(nextPlayers)
      setMembers(memberError ? [] : nextMembers)
      setSelectedDivisionId((current) => {
        if (current && nextDivisions.some((division) => division.id === current)) return current
        const preferred = preferredDivisionName?.trim().toLowerCase()
        return nextDivisions.find((division) => division.name.trim().toLowerCase() === preferred)?.id || nextDivisions[0]?.id || null
      })
      setDirty(false)
      if (memberError) setMessage(memberError.message)
      return true
    }
  const selectedDivision = divisions.find((division) => division.id === selectedDivisionId) || null
  function addDivision(name: string) {
      if (divisions.some((division) => division.name === name)) return
      const nextDivision = { id: `new-${name}`, name }
      setDivisions((current) => [...current, nextDivision])
      setSelectedDivisionId(nextDivision.id)
      setShowDivisionOptions(false)
      setShowPlayerForm(false)
      setShowStaffForm(false)
      setDirty(true)
      setMessage('La división se añadió al borrador. Guarda para crearla.')
    }
  function removeDivision(divisionId: string) {
      const division = divisions.find((item) => item.id === divisionId)
      if (!division || !window.confirm(`¿Seguro que deseas eliminar la división "${division.name}"?`)) return
  
      const remaining = divisions.filter((division) => division.id !== divisionId)
      setDivisions(remaining)
      setSelectedDivisionId((current) => current === divisionId ? remaining[0]?.id || null : current)
      setDirty(true)
      setShowPlayerForm(false)
      setShowStaffForm(false)
      setMessage('La división se quitó del borrador. Guarda para confirmar.')
    }
  async function saveDivisions() {
      if (!supabase || !teamId) return
      if (!dirty) {
        setEditing(false)
        setShowPlayerForm(false)
        setShowStaffForm(false)
        setShowDivisionOptions(false)
        setMessage('No hay cambios de divisiones para guardar.')
        return
      }
      const selectedDivisionName = selectedDivision?.name
      setSaving(true)
      setMessage('')
      const { error } = await supabase.rpc('save_team_divisions', { p_team_id: teamId, p_divisions: divisions.map((division) => division.name) })
      setSaving(false)
      if (error) return setMessage(error.message)
      const loaded = await loadData(selectedDivisionName)
      if (!loaded) return
      setEditing(false)
      setShowPlayerForm(false)
      setShowStaffForm(false)
      setShowDivisionOptions(false)
      setMessage('Los cambios de la división se guardaron correctamente.')
    }

  return {
    loadData,
    selectedDivision,
    addDivision,
    removeDivision,
    saveDivisions,
  }
}
