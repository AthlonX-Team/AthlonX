'use client'

import { useMemo, useState } from 'react'
import { Callup, CallupPlayer, CallupRule, Division, FixtureDate, PendingSelection, RosterEntry, TeamStaff, TournamentMatch, TournamentTeam } from '../../types'
import { defaultRule, displayStatus, getFixtureDeadline } from '../../utils'

// Estado y valores derivados de tournament-callups-panel.
export function useTournamentcallupspanelState({
  tournamentId,
  divisions: _divisions,
  teams,
  matches,
  rosters,
  isOwner,
  initialMatchId,
  initialTeamId,
  readOnly = false,
  managedTeamId,
  tournamentStartDate,
}: {
  tournamentId: string
  divisions: Division[]
  teams: TournamentTeam[]
  matches: TournamentMatch[]
  rosters: RosterEntry[]
  isOwner: boolean
  initialMatchId?: string
  initialTeamId?: string
  readOnly?: boolean
  managedTeamId?: string
  tournamentStartDate?: string | null
}) {
  const fixtureDates = useMemo<FixtureDate[]>(() => {
    const grouped = new Map<string, FixtureDate>()
    matches.forEach((match) => {
      const current = grouped.get(match.fixture_id) || { fixtureId: match.fixture_id, dateNumber: match.date_number, calendarDate: match.calendar_date, callupDeadlineAt: null, matches: [] }
      current.matches.push(match)
      grouped.set(match.fixture_id, current)
    })
    return [...grouped.values()].sort((left, right) => left.dateNumber - right.dateNumber)
  }, [matches])
  const initialFixture = fixtureDates.find((fixture) => fixture.matches.some((match) => match.id === initialMatchId)) || fixtureDates[0]
  const [rule, setRule] = useState<CallupRule>({ ...defaultRule, tournament_id: tournamentId })
  const [callups, setCallups] = useState<Callup[]>([])
  const [callupPlayers, setCallupPlayers] = useState<CallupPlayer[]>([])
  const [teamStaff, setTeamStaff] = useState<TeamStaff[]>([])
  const [tournamentName, setTournamentName] = useState('AthlonX')
  const [manageableTeamIds, setManageableTeamIds] = useState<string[]>([])
  const [staffTeamIds, setStaffTeamIds] = useState<string[]>([])
  const [isTournamentCreator, setIsTournamentCreator] = useState(false)
  const [selectedDateNumber, setSelectedDateNumber] = useState(initialFixture?.dateNumber || 0)
  const [selectedTeamId, setSelectedTeamId] = useState(initialTeamId || '')
  const [selectedDivisionId, setSelectedDivisionId] = useState('')
  const [selectedPlayerIds, setSelectedPlayerIds] = useState<string[]>([])
  const [playerShirtNumbers, setPlayerShirtNumbers] = useState<Record<string, string>>({})
  const [inactivePlayerId, setInactivePlayerId] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [fixtureDeadlines, setFixtureDeadlines] = useState<Record<string, string | null>>({})
  const [deadlineDraft, setDeadlineDraft] = useState('')
  const [deadlineSaving, setDeadlineSaving] = useState(false)
  const [editingList, setEditingList] = useState(false)
  const [pendingSelection, setPendingSelection] = useState<PendingSelection | null>(null)
  // The organizer-only controls must be based on the persisted tournament creator,
  // not on a permission hint passed by a parent view.
  const canManageTournament = Boolean(isOwner && isTournamentCreator)
  const viewOnly = readOnly || (!managedTeamId && !canManageTournament)
  const canManageDeadline = Boolean(canManageTournament && !managedTeamId && !readOnly)
  const selectedFixture = fixtureDates.find((fixture) => fixture.dateNumber === selectedDateNumber) || fixtureDates[0] || null
  const dateTeamIds = selectedFixture ? Array.from(new Set(selectedFixture.matches.flatMap((match) => [match.local_team_id, match.visitor_team_id]))) : []
  const dateTeams = dateTeamIds.flatMap((teamId) => teams.filter((team) => team.id === teamId))
  const calculatedDeadline = getFixtureDeadline(selectedFixture, tournamentStartDate, rule.lock_hours_before, selectedFixture ? fixtureDeadlines[selectedFixture.fixtureId] : null)
  const counts = useMemo(
    () =>
      callups.reduce(
        (summary, callup) => {
          const status = displayStatus(callup)
          if (status === 'Enviada') summary.submitted += 1
          else if (status === 'Bloqueada') summary.locked += 1
          else if (status === 'En edición' || status === 'Reabierta') summary.editing += 1
          else summary.pending += 1
          return summary
        },
        { pending: 0, editing: 0, submitted: 0, locked: 0 }
      ),
    [callups]
  )
  return {
    tournamentId,
    _divisions,
    teams,
    matches,
    rosters,
    isOwner,
    initialMatchId,
    initialTeamId,
    readOnly,
    managedTeamId,
    tournamentStartDate,
    fixtureDates,
    initialFixture,
    rule,
    setRule,
    callups,
    setCallups,
    callupPlayers,
    setCallupPlayers,
    teamStaff,
    setTeamStaff,
    tournamentName,
    setTournamentName,
    manageableTeamIds,
    setManageableTeamIds,
    staffTeamIds,
    setStaffTeamIds,
    isTournamentCreator,
    setIsTournamentCreator,
    selectedDateNumber,
    setSelectedDateNumber,
    selectedTeamId,
    setSelectedTeamId,
    selectedDivisionId,
    setSelectedDivisionId,
    selectedPlayerIds,
    setSelectedPlayerIds,
    playerShirtNumbers,
    setPlayerShirtNumbers,
    inactivePlayerId,
    setInactivePlayerId,
    loading,
    setLoading,
    saving,
    setSaving,
    message,
    setMessage,
    error,
    setError,
    fixtureDeadlines,
    setFixtureDeadlines,
    deadlineDraft,
    setDeadlineDraft,
    deadlineSaving,
    setDeadlineSaving,
    editingList,
    setEditingList,
    pendingSelection,
    setPendingSelection,
    canManageTournament,
    viewOnly,
    canManageDeadline,
    selectedFixture,
    dateTeamIds,
    dateTeams,
    calculatedDeadline,
    counts,
  }
}
