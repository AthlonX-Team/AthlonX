'use client'

import { FormEvent, useState } from 'react'
import { supabase } from '../../../../../lib/supabase'
import { Team, TournamentDivision } from './types'

// Estado, consultas y acciones de Teams.
export function useTeams({
  tournamentId,
  teams,
  divisions,
  location,
  canManage,
  onTeamAdded,
  onTeamRemoved,
  onDivisionAdded,
  onDivisionRemoved,
}: {
  tournamentId?: string
  teams: Team[]
  divisions: TournamentDivision[]
  location?: string
  canManage: boolean
  onTeamAdded: (team: Team) => void
  onTeamRemoved: (teamId: string) => void
  onDivisionAdded: (division: TournamentDivision) => void
  onDivisionRemoved: (divisionId: string) => void
}) {
  const [newDivision, setNewDivision] = useState('')
  const [newTeam, setNewTeam] = useState('')
  const [newTeamDivision, setNewTeamDivision] = useState(divisions[0]?.id ?? '')
  const [notice, setNotice] = useState('')

  async function addDivision(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !tournamentId || !newDivision.trim()) return
    const { data, error } = await supabase
      .from('tournament_divisions')
      .insert({ tournament_id: tournamentId, name: newDivision.trim(), sort_order: divisions.length })
      .select('id,name,sort_order')
      .single()
    if (error || !data) return setNotice(error?.message || 'No se pudo crear la división.')
    onDivisionAdded({ id: data.id, name: data.name, sortOrder: data.sort_order })
    setNewDivision('')
    setNewTeamDivision(data.id)
    setNotice('División agregada correctamente.')
  }

  async function addTeam(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !tournamentId || !newTeam.trim() || !newTeamDivision) return
    const division = divisions.find((item) => item.id === newTeamDivision)
    if (!division) return
    const { data: team, error: teamError } = await supabase
      .from('teams')
      .insert({ name: newTeam.trim(), city: location || null })
      .select('id,name,logo_url')
      .single()
    if (teamError || !team) return setNotice(teamError?.message || 'No se pudo crear el equipo.')
    const { error: linkError } = await supabase.from('tournament_teams').insert({ tournament_id: tournamentId, division_id: newTeamDivision, team_id: team.id })
    if (linkError) return setNotice(linkError.message)
    onTeamAdded({ id: team.id, name: team.name, logo: team.logo_url, divisionId: newTeamDivision, division: division.name })
    setNewTeam('')
    setNotice('Equipo agregado al torneo.')
  }

  async function removeTeam(team: Team) {
    if (!supabase || !tournamentId || !team.id || !window.confirm(`¿Eliminar ${team.name} de este torneo?`)) return
    const { error } = await supabase.from('tournament_teams').delete().eq('tournament_id', tournamentId).eq('team_id', team.id)
    if (error) return setNotice(error.message)
    onTeamRemoved(team.id)
    setNotice('Equipo retirado del torneo.')
  }

  async function removeDivision(division: TournamentDivision) {
    if (!supabase || !division.id) return
    if (teams.some((team) => team.divisionId === division.id)) return setNotice('Retira primero los equipos de esta división.')
    if (!window.confirm(`¿Eliminar la división ${division.name}?`)) return
    const { error } = await supabase.from('tournament_divisions').delete().eq('id', division.id)
    if (error) return setNotice(error.message)
    onDivisionRemoved(division.id)
    setNotice('División eliminada.')
  }

  return {
    newDivision,
    setNewDivision,
    newTeam,
    setNewTeam,
    newTeamDivision,
    setNewTeamDivision,
    notice,
    setNotice,
    addDivision,
    addTeam,
    removeTeam,
    removeDivision,
  }
}
