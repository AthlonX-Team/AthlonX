'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { foldName, MatchRow, normalizeMatch, RosterRow, TeamDivision, TeamPlayerProfile, TeamTournament, TeamTournamentLink, TournamentWithCallups } from './team-tournaments-types'

// Carga los torneos activos del equipo con sus fechas, partidos y plantillas por división.
// La usan este panel, la tarjeta de convocatorias de Mi equipo y la página de convocatoria.
export function useTeamTournaments(teamId: string, teamName: string) {
  const [tournaments, setTournaments] = useState<TournamentWithCallups[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    async function load() {
      if (!supabase) {
        setLoading(false)
        return
      }
      const { data: links, error: linksError } = await supabase
        .from('tournament_teams')
        .select('tournament_id, division_id, tournament_divisions(name)')
        .eq('team_id', teamId)
      if (linksError) {
        setError(linksError.message)
        setLoading(false)
        return
      }
      const typedLinks = (links ?? []) as TeamTournamentLink[]
      const tournamentIds = Array.from(new Set(typedLinks.map((link) => link.tournament_id)))
      if (!tournamentIds.length) {
        setTournaments([])
        setLoading(false)
        return
      }
      const [{ data: tournamentRows }, { data: fixtures }, { data: playerLinks }, { data: teamDivisions }] = await Promise.all([
        supabase
          .from('tournaments')
          .select('id, name, status, start_date')
          .in('id', tournamentIds)
          .neq('status', 'finished')
          .order('start_date', { ascending: true }),
        supabase.from('fixtures').select('id, tournament_id, date_number, calendar_date').in('tournament_id', tournamentIds).order('date_number'),
        supabase.from('team_players').select('team_id, division_id, player_id').eq('team_id', teamId),
        supabase.from('team_division_catalog').select('id, name').eq('team_id', teamId),
      ])
      const fixtureIds = (fixtures ?? []).map((fixture) => fixture.id)
      const playerIds = (playerLinks ?? []).map((link) => link.player_id)
      const [{ data: matchRows }, { data: players }] = await Promise.all([
        fixtureIds.length
          ? supabase
              .from('matches')
              .select(
                'id, fixture_id, division_id, scheduled_time, local_team_id, visitor_team_id, local:teams!matches_local_team_id_fkey(name), visitor:teams!matches_visitor_team_id_fkey(name)'
              )
              .in('fixture_id', fixtureIds)
          : Promise.resolve({ data: [] }),
        playerIds.length
          ? supabase.from('players').select('id, full_name, shirt_number, position').in('id', playerIds)
          : Promise.resolve({ data: [] }),
      ])
      const divisionNames = new Map<string, string>()
      typedLinks.forEach((link) => {
        const division = Array.isArray(link.tournament_divisions) ? link.tournament_divisions[0] : link.tournament_divisions
        divisionNames.set(link.division_id, division?.name || 'División')
      })
      const teamDivisionNames = new Map((teamDivisions ?? []).map((division) => [division.id, division.name]))
      const tournamentDivisionByName = new Map(Array.from(divisionNames.entries()).map(([id, name]) => [foldName(name), id]))
      const rosterById = new Map(((players as TeamPlayerProfile[]) ?? []).map((player) => [player.id, player]))
      const rosters: RosterRow[] = (playerLinks ?? [])
        .map((link) => {
          const player = rosterById.get(link.player_id)
          const divisionName = teamDivisionNames.get(link.division_id) || null
          const normalizedDivisionName = divisionName ? foldName(divisionName) : undefined
          const tournamentDivisionId =
            (normalizedDivisionName ? tournamentDivisionByName.get(normalizedDivisionName) : null) ||
            (link.division_id && divisionNames.has(link.division_id) ? link.division_id : null)
          return player
            ? {
                team_id: teamId,
                division_id: tournamentDivisionId,
                division_name: divisionName,
                player_id: link.player_id,
                full_name: player.full_name,
                shirt_number: player.shirt_number,
                position: player.position,
              }
            : null
        })
        .filter((row): row is RosterRow => Boolean(row))
      const fixtureById = new Map((fixtures ?? []).map((fixture) => [fixture.id, fixture]))
      const normalizedMatches = ((matchRows ?? []) as MatchRow[]).map((match) => normalizeMatch(match, fixtureById, divisionNames))
      const nextTournaments = ((tournamentRows ?? []) as TeamTournament[])
        .map((tournament) => {
          const tournamentLinks = typedLinks.filter((link) => link.tournament_id === tournament.id)
          const divisions = Array.from(
            new Map(tournamentLinks.map((link) => [link.division_id, { id: link.division_id, name: divisionNames.get(link.division_id) || 'División' }])).values()
          )
          const teams = divisions.map((division) => ({ id: teamId, name: teamName, division_id: division.id, division_name: division.name }))
          return { ...tournament, divisions, teams, matches: normalizedMatches.filter((match) => match.tournament_id === tournament.id), rosters }
        })
        .filter((tournament) => tournament.matches.length > 0)
      if (!active) return
      setTournaments(nextTournaments)
      setError('')
      setLoading(false)
    }
    void load()
    return () => {
      active = false
    }
  }, [teamId, teamName])

  return { tournaments, loading, error }
}

