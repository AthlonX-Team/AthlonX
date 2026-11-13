'use client'

import { useEffect, useState } from 'react'
import { buildDateSave } from '../_lib/fixture-save'
import { groupTeams, validateGeneration } from '../_lib/fixture-generate'
import { AutomaticDivisionConfig, DraftNewFixtureMatch, FixtureDateChange, FixtureMatchChange, FixtureNewMatch, FixtureTimeChange, ManualPairing, Tournament, TournamentTeam } from '../_lib/types'

export type FixturesSectionProps = {
  tournament: Tournament
  teams: TournamentTeam[]
  dates: number[]
  canManage: boolean
  onGenerate: (teamIds: string[], mode: 'automatic' | 'manual', pairings?: ManualPairing[], divisionConfigs?: AutomaticDivisionConfig[]) => void
  onSaveChanges: (dateChanges: FixtureDateChange[], timeChanges: FixtureTimeChange[], matchChanges: FixtureMatchChange[], newMatches?: FixtureNewMatch[], deletedMatchIds?: string[]) => void
  onDeleteFixture: (dateNumber: number) => Promise<void>
}

// Estado y cálculos de la sección de fixtures: selección de equipos, borradores de cada fecha y modos.
export function useFixturesState({ tournament, teams, dates, canManage, onGenerate, onSaveChanges, onDeleteFixture }: FixturesSectionProps) {
  const [mode, setMode] = useState<'automatic' | 'manual'>('automatic')
  const [query, setQuery] = useState('')
  const [selectedTeamIds, setSelectedTeamIds] = useState<string[]>(Array.from(new Set(teams.map((team) => team.id))))
  const [manualPairings, setManualPairings] = useState<ManualPairing[]>([])
  const [manualDivisionId, setManualDivisionId] = useState(teams[0]?.division_id || '')
  const [localTeamId, setLocalTeamId] = useState('')
  const [visitorTeamId, setVisitorTeamId] = useState('')
  const [matchesPerDivision, setMatchesPerDivision] = useState<Record<string, string>>({})
  const [editingDate, setEditingDate] = useState<number | null>(null)
  const [draftDates, setDraftDates] = useState<Record<string, string>>({})
  const [draftTimes, setDraftTimes] = useState<Record<string, string>>({})
  const [draftPairs, setDraftPairs] = useState<Record<string, { localTeamId: string; visitorTeamId: string }>>({})
  const [draftNewMatches, setDraftNewMatches] = useState<Record<string, DraftNewFixtureMatch[]>>({})
  const [deletedMatchIds, setDeletedMatchIds] = useState<string[]>([])
  const [deleteDate, setDeleteDate] = useState<number | null>(null)
  const [deleteMatchId, setDeleteMatchId] = useState<string | null>(null)
  const [editError, setEditError] = useState('')
  const [printTarget, setPrintTarget] = useState<number | 'all' | null>(null)
  const fixtureMatches = tournament.fixtureMatches ?? []
  const divisionRows = Array.from(new Map(teams.map((team) => [team.division_id, { id: team.division_id, name: team.division_name }])).values())
  const groupedTeams = groupTeams(teams)
  const filteredTeams = groupedTeams.filter((team) => `${team.name} ${team.handle || ''} ${team.athlonx_code || ''}`.toLowerCase().includes(query.toLowerCase()))
  const divisionTeams = Array.from(new Map(teams.filter((team) => team.division_id === manualDivisionId && selectedTeamIds.includes(team.id)).map((team) => [team.id, team])).values())
  const automaticConfigs = divisionRows.map((division) => ({
    divisionId: division.id,
    matchesPerDate: Number(matchesPerDivision[division.id] ?? Math.floor(teams.filter((team) => team.division_id === division.id && selectedTeamIds.includes(team.id)).length / 2)),
  }))
  const canGenerate = mode === 'automatic' ? selectedTeamIds.length >= 2 && automaticConfigs.some((config) => config.matchesPerDate > 0) : manualPairings.length > 0
  const fixtureGroups = dates.map((date) => ({ date, matches: fixtureMatches.filter((match) => match.date_number === date), calendarDate: draftDates[String(date)] || '' }))
  const datesSignature = dates.join(',')
  const fixtureSignature = fixtureMatches.map((match) => `${match.id}:${match.calendar_date || ''}:${match.scheduled_time || ''}:${match.local_team_id}:${match.visitor_team_id}`).join('|')

  function resetDrafts() {
    setDraftDates(Object.fromEntries(dates.map((date) => [String(date), fixtureMatches.find((match) => match.date_number === date)?.calendar_date || tournament.start_date || ''])))
    setDraftTimes(Object.fromEntries(fixtureMatches.map((match) => [match.id, match.scheduled_time || ''])))
    setDraftPairs(Object.fromEntries(fixtureMatches.map((match) => [match.id, { localTeamId: match.local_team_id, visitorTeamId: match.visitor_team_id }])))
    setDraftNewMatches({})
    setDeletedMatchIds([])
    setEditingDate(null)
  }

  useEffect(() => {
    resetDrafts()
    // Las fechas y los partidos cambian desde fuera: se vuelven a copiar a los borradores.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [datesSignature, fixtureSignature, tournament.start_date])

  useEffect(() => {
    setMatchesPerDivision((current) =>
      Object.fromEntries(
        divisionRows.map((division) => [
          division.id,
          current[division.id] ?? String(Math.floor(teams.filter((team) => team.division_id === division.id && selectedTeamIds.includes(team.id)).length / 2)),
        ])
      )
    )
  }, [divisionRows.map((division) => division.id).join('|'), selectedTeamIds.join(','), teams.length])

  useEffect(() => {
    const clearPrintTarget = () => setPrintTarget(null)
    window.addEventListener('afterprint', clearPrintTarget)
    return () => window.removeEventListener('afterprint', clearPrintTarget)
  }, [])

  return {
    tournament,
    teams,
    dates,
    canManage,
    onDeleteFixture,
    mode,
    setMode,
    query,
    setQuery,
    selectedTeamIds,
    manualPairings,
    setManualPairings,
    manualDivisionId,
    setManualDivisionId,
    localTeamId,
    setLocalTeamId,
    visitorTeamId,
    setVisitorTeamId,
    matchesPerDivision,
    setMatchesPerDivision,
    editingDate,
    setEditingDate,
    draftDates,
    setDraftDates,
    draftTimes,
    setDraftTimes,
    draftPairs,
    setDraftPairs,
    draftNewMatches,
    setDraftNewMatches,
    deletedMatchIds,
    setDeletedMatchIds,
    deleteDate,
    setDeleteDate,
    deleteMatchId,
    setDeleteMatchId,
    editError,
    printTarget,
    fixtureMatches,
    divisionRows,
    filteredTeams,
    divisionTeams,
    automaticConfigs,
    canGenerate,
    fixtureGroups,
    setSelectedTeamIds,
    setEditError,
    resetDrafts,
    onGenerate,
    onSaveChanges,
    setPrintTarget,
  }
}
