'use client'

import { useEffect, useState } from 'react'
import { groupTeams } from '../_lib/fixture-generate'
import { buildLegacyChanges } from '../_lib/legacy-fixture-changes'
import { AutomaticDivisionConfig, FixtureDateChange, FixtureMatchChange, FixtureNewMatch, FixtureTimeChange, ManualPairing, Tournament, TournamentTeam } from '../_lib/types'

export type LegacyFixturesSectionProps = {
  tournament: Tournament
  teams: TournamentTeam[]
  dates: number[]
  canManage: boolean
  onGenerate: (teamIds: string[], mode: 'automatic' | 'manual', pairings?: ManualPairing[], divisionConfigs?: AutomaticDivisionConfig[]) => void
  onSaveChanges: (dateChanges: FixtureDateChange[], timeChanges: FixtureTimeChange[], matchChanges: FixtureMatchChange[], newMatches?: FixtureNewMatch[], deletedMatchIds?: string[]) => void
  onDeleteFixture: (dateNumber: number) => Promise<void>
}

// Estado, cálculos y acciones de la sección de fixtures en su versión anterior (sin edición por fecha).
export function useLegacyFixturesSection({ tournament, teams, dates, canManage, onGenerate, onSaveChanges, onDeleteFixture }: LegacyFixturesSectionProps) {
  const [mode, setMode] = useState<'automatic' | 'manual'>('automatic')
  const [query, setQuery] = useState('')
  const [selectedTeamIds, setSelectedTeamIds] = useState<string[]>(Array.from(new Set(teams.map((team) => team.id))))
  const [manualPairings, setManualPairings] = useState<ManualPairing[]>([])
  const [manualDivisionId, setManualDivisionId] = useState(teams[0]?.division_id || '')
  const [localTeamId, setLocalTeamId] = useState('')
  const [visitorTeamId, setVisitorTeamId] = useState('')
  const [matchesPerDivision, setMatchesPerDivision] = useState<Record<string, string>>({})
  const [draftDates, setDraftDates] = useState<Record<string, string>>({})
  const [draftTimes, setDraftTimes] = useState<Record<string, string>>({})
  const [draftPairs, setDraftPairs] = useState<Record<string, { localTeamId: string; visitorTeamId: string }>>({})
  const [editError, setEditError] = useState('')
  const [printTarget, setPrintTarget] = useState<number | 'all' | null>(null)
  const [deleteConfirmationDate, setDeleteConfirmationDate] = useState<number | null>(null)
  const fixtureMatches = tournament.fixtureMatches ?? []
  const divisionRows = Array.from(new Map(teams.map((team) => [team.division_id, { id: team.division_id, name: team.division_name }])).values())
  const datesSignature = dates.join(',')
  const fixtureSignature = fixtureMatches.map((match) => `${match.id}:${match.calendar_date || ''}:${match.scheduled_time || ''}`).join('|')
  const divisionSignature = divisionRows.map((division) => division.id).join('|')

  useEffect(() => {
    setDraftDates(Object.fromEntries(dates.map((date) => [String(date), fixtureMatches.find((match) => match.date_number === date)?.calendar_date || tournament.start_date || ''])))
    setDraftTimes(Object.fromEntries(fixtureMatches.map((match) => [match.id, match.scheduled_time || ''])))
    setDraftPairs(Object.fromEntries(fixtureMatches.map((match) => [match.id, { localTeamId: match.local_team_id, visitorTeamId: match.visitor_team_id }])))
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
  }, [divisionSignature, selectedTeamIds.join(','), teams.length])

  useEffect(() => {
    const clearPrintTarget = () => setPrintTarget(null)
    window.addEventListener('afterprint', clearPrintTarget)
    return () => window.removeEventListener('afterprint', clearPrintTarget)
  }, [])

  const groupedTeams = groupTeams(teams)
  const filteredTeams = groupedTeams.filter((team) => `${team.name} ${team.handle || ''} ${team.athlonx_code || ''}`.toLowerCase().includes(query.toLowerCase()))
  const divisionTeams = Array.from(new Map(teams.filter((team) => team.division_id === manualDivisionId && selectedTeamIds.includes(team.id)).map((team) => [team.id, team])).values())
  const fixtureGroups = dates.map((date) => ({ date, matches: fixtureMatches.filter((match) => match.date_number === date), calendarDate: draftDates[String(date)] || '' }))
  const { dateChanges, timeChanges, matchChanges } = buildLegacyChanges({ tournament, fixtureMatches, fixtureGroups, draftTimes, draftPairs })
  const hasDraftChanges = dateChanges.length > 0 || timeChanges.length > 0 || matchChanges.length > 0
  const printDates = printTarget === 'all' ? dates : typeof printTarget === 'number' ? [printTarget] : []
  const automaticConfigs = divisionRows.map((division) => ({ divisionId: division.id, matchesPerDate: Number(matchesPerDivision[division.id] ?? 0) }))
  const canGenerate = mode === 'automatic' ? selectedTeamIds.length >= 2 && automaticConfigs.some((config) => config.matchesPerDate > 0) : manualPairings.length > 0

  const toggleTeam = (teamId: string) => setSelectedTeamIds((current) => (current.includes(teamId) ? current.filter((id) => id !== teamId) : [...current, teamId]))
  const addManualPairing = () => {
    if (!manualDivisionId || !localTeamId || !visitorTeamId || localTeamId === visitorTeamId) return
    setManualPairings((current) => [...current, { divisionId: manualDivisionId, localTeamId, visitorTeamId }])
    setLocalTeamId('')
    setVisitorTeamId('')
  }
  const generateFixture = () => {
    setEditError('')
    if (mode === 'automatic') {
      for (const config of automaticConfigs) {
        const selectedDivisionTeams = teams.filter((team) => team.division_id === config.divisionId && selectedTeamIds.includes(team.id))
        const maximumMatches = Math.floor(selectedDivisionTeams.length / 2)
        if (!Number.isInteger(config.matchesPerDate) || config.matchesPerDate < 0 || config.matchesPerDate > maximumMatches) {
          const division = divisionRows.find((item) => item.id === config.divisionId)
          setEditError(`${division?.name || 'La división'} permite entre 0 y ${maximumMatches} partidos con los equipos seleccionados.`)
          return
        }
      }
      if (!automaticConfigs.some((config) => config.matchesPerDate > 0)) {
        setEditError('Configura al menos un partido para generar la fecha.')
        return
      }
    }
    onGenerate(selectedTeamIds, mode, manualPairings, automaticConfigs)
  }
  const saveFixtureChanges = () => {
    setEditError('')
    for (const fixture of fixtureGroups) {
      const usedTeams = new Set<string>()
      for (const match of fixture.matches) {
        const pair = draftPairs[match.id] || { localTeamId: match.local_team_id, visitorTeamId: match.visitor_team_id }
        if (!pair.localTeamId || !pair.visitorTeamId || pair.localTeamId === pair.visitorTeamId) {
          setEditError(`El partido de la Fecha ${fixture.date} debe tener dos equipos diferentes.`)
          return
        }
        if (usedTeams.has(pair.localTeamId) || usedTeams.has(pair.visitorTeamId)) {
          setEditError(`Un equipo no puede jugar dos veces en la Fecha ${fixture.date}.`)
          return
        }
        usedTeams.add(pair.localTeamId)
        usedTeams.add(pair.visitorTeamId)
      }
    }
    onSaveChanges(dateChanges, timeChanges, matchChanges)
  }
  const printFixture = (target: number | 'all') => {
    setPrintTarget(target)
    window.setTimeout(() => window.print(), 0)
  }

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
    draftDates,
    setDraftDates,
    draftTimes,
    setDraftTimes,
    draftPairs,
    setDraftPairs,
    editError,
    printTarget,
    deleteConfirmationDate,
    setDeleteConfirmationDate,
    fixtureMatches,
    divisionRows,
    filteredTeams,
    divisionTeams,
    automaticConfigs,
    canGenerate,
    fixtureGroups,
    hasDraftChanges,
    printDates,
    toggleTeam,
    addManualPairing,
    generateFixture,
    saveFixtureChanges,
    printFixture,
  }
}

export type LegacyFixturesVm = ReturnType<typeof useLegacyFixturesSection>
