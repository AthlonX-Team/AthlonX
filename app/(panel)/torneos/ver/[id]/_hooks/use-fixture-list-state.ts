import { useEffect, useState } from 'react'
import { supabase } from '../../../../../../lib/supabase'
import { normalizeFixtureRecesses } from '../_lib/fixture-helpers/schedule-order'
import type { DraftNewFixtureMatch, FixtureRecess, FixtureRecord, Match, Tournament, TournamentTeam } from '../_lib/types'

// Estado de la lista de fixtures: fechas, borradores de edición y partidos nuevos.
export function useFixtureListState({ tournament, teams, dates, matches }: { tournament: Tournament; teams: TournamentTeam[]; dates: number[]; matches: Match[] }) {
  const [fixtureRecords, setFixtureRecords] = useState<FixtureRecord[]>([])
  const [canManage, setCanManage] = useState(false)
  const [editingDate, setEditingDate] = useState<number | null>(null)
  const [draftDates, setDraftDates] = useState<Record<string, string>>({})
  const [draftTimes, setDraftTimes] = useState<Record<string, string>>({})
  const [draftCourts, setDraftCourts] = useState<Record<string, string>>({})
  const [courtsCount, setCourtsCount] = useState(1)
  const [draftPairs, setDraftPairs] = useState<Record<string, { localTeamId: string; visitorTeamId: string }>>({})
  const [draftRecesses, setDraftRecesses] = useState<Record<string, FixtureRecess[]>>({})
  const [deletedMatchIds, setDeletedMatchIds] = useState<string[]>([])
  const [addingDate, setAddingDate] = useState<number | null>(null)
  const [newMatch, setNewMatch] = useState<DraftNewFixtureMatch>({ divisionId: '', localTeamId: '', visitorTeamId: '', scheduledTime: '' })
  const [message, setMessage] = useState('')
  const [printTarget, setPrintTarget] = useState<number | null>(null)
  const [activeDate, setActiveDate] = useState<number | null>(null)
  const fixtureDateNumbers = Array.from(new Set([...dates, ...fixtureRecords.map((fixture) => fixture.date_number)])).sort((left, right) => left - right)

  useEffect(() => {
    let active = true
    void (async () => {
      if (!supabase) return
      const [{ data: userData }, { data: tournamentRow }, { data: rows }, { data: settings }] = await Promise.all([
        supabase.auth.getUser(),
        supabase.from('tournaments').select('created_by').eq('id', tournament.id).maybeSingle(),
        supabase.from('fixtures').select('id, date_number, calendar_date, recesses').eq('tournament_id', tournament.id).order('date_number'),
        supabase.from('tournament_competition_settings').select('courts_count').eq('tournament_id', tournament.id).maybeSingle(),
      ])
      if (!active) return
      setCanManage(tournamentRow?.created_by === userData.user?.id)
      setFixtureRecords((rows ?? []) as FixtureRecord[])
      setCourtsCount(Math.max(1, Number(settings?.courts_count || 1)))
    })()
    return () => {
      active = false
    }
  }, [tournament.id])

  useEffect(() => {
    setDraftDates(
      Object.fromEntries(
        fixtureDateNumbers.map((date) => [
          String(date),
          matches.find((match) => match.date_number === date)?.calendar_date || fixtureRecords.find((fixture) => fixture.date_number === date)?.calendar_date || tournament.start_date || '',
        ])
      )
    )
    setDraftTimes(Object.fromEntries(matches.map((match) => [match.id, match.scheduled_time || ''])))
    setDraftCourts(Object.fromEntries(matches.map((match) => [match.id, String(match.court_number || '')])))
    setDraftPairs(Object.fromEntries(matches.map((match) => [match.id, { localTeamId: match.local_team_id, visitorTeamId: match.visitor_team_id }])))
    setDraftRecesses(
      Object.fromEntries(
        fixtureDateNumbers.map((date) => {
          const fixture = fixtureRecords.find((item) => item.date_number === date)
          return [String(date), normalizeFixtureRecesses(fixture?.recesses, fixture?.id || `date-${date}`)]
        })
      )
    )
  }, [
    fixtureDateNumbers.join(','),
    matches.map((match) => `${match.id}:${match.calendar_date || ''}:${match.scheduled_time || ''}:${match.local_team_id}:${match.visitor_team_id}`).join('|'),
    fixtureRecords.map((fixture) => `${fixture.id}:${fixture.date_number}:${JSON.stringify(fixture.recesses)}`).join('|'),
    tournament.start_date,
  ])

  return {
    fixtureRecords,
    setFixtureRecords,
    canManage,
    setCanManage,
    editingDate,
    setEditingDate,
    draftDates,
    setDraftDates,
    draftTimes,
    setDraftTimes,
    draftCourts,
    setDraftCourts,
    courtsCount,
    setCourtsCount,
    draftPairs,
    setDraftPairs,
    draftRecesses,
    setDraftRecesses,
    deletedMatchIds,
    setDeletedMatchIds,
    addingDate,
    setAddingDate,
    newMatch,
    setNewMatch,
    message,
    setMessage,
    printTarget,
    setPrintTarget,
    activeDate,
    setActiveDate,
    fixtureDateNumbers,
    tournament,
    teams,
    dates,
    matches,
  }
}
