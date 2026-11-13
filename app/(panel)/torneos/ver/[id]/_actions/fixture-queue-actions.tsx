import { leagueFormats } from '../../../../../../lib/league'
import type { LeagueSettings, ScheduleDate } from '../../../../../../Components/torneo/league-generator'
import { supabase } from '../../../../../../lib/supabase'
import { FixtureDateChange, FixtureMatchChange, FixtureNewMatch, FixtureTimeChange, PendingOperation } from '../_lib/types'
import type { useTournamentData } from '../_hooks/use-tournament-data'
import type { createTournamentBase } from './tournament-base'
import type { createSettingsActions } from './settings-actions'

export function createFixtureQueueActions(ctx: ReturnType<typeof useTournamentData> & ReturnType<typeof createTournamentBase> & ReturnType<typeof createSettingsActions>) {
  const { canManage, data, dates, error, loadTournament, matches, message, setMessage, setPendingOperations, setShowOperationSave, tournament } = ctx

  function queueOperation(operation: Omit<PendingOperation, 'id'>) {
    setPendingOperations((current) => [...current, { ...operation, id: `${operation.kind}-${Date.now()}-${current.length}` }])
    setMessage('')
  }

  function requestScheduleFixture(scheduleDates: ScheduleDate[], settings: LeagueSettings, summary: string) {
    queueOperation({
      title: summary === 'Semifinales' || summary === 'Final' ? `Generar ${summary.toLowerCase()}` : 'Generar fixture de liga',
      kind: 'generate-fixture',
      payload: { mode: 'schedule', dates: JSON.stringify(scheduleDates), settings: JSON.stringify(settings) },
      changes: [
        { label: 'Fixture', before: 'Sin cambios', after: summary, beforeValue: null, afterValue: summary },
        {
          label: 'Formato',
          before: 'Sin cambios',
          after: [
            leagueFormats[settings.format],
            settings.legs === 2 ? 'ida y vuelta' : `${settings.legs} vuelta${settings.legs === 1 ? '' : 's'}`,
            `${settings.courts} cancha${settings.courts === 1 ? '' : 's'}`,
          ].join(' · '),
          beforeValue: null,
          afterValue: settings.format,
        },
      ],
    })
  }

  // Crea las fechas calculadas por el generador de liga y guarda formato y tiempos.
  async function performScheduleFixture(operation: PendingOperation): Promise<string | null> {
    if (!supabase || !canManage) return 'No tienes permisos para generar fixtures.'
    const scheduleDates = JSON.parse(operation.payload.dates || '[]') as ScheduleDate[]
    const settings = JSON.parse(operation.payload.settings || '{}') as LeagueSettings
    if (!scheduleDates.length) return 'No hay partidos para programar.'
    const { error: settingsError } = await supabase.from('tournament_competition_settings').upsert(
      {
        tournament_id: tournament.id,
        competition_format: settings.format,
        round_robin_legs: settings.legs,
        qualifying_teams_per_group: settings.playoffTeams,
        courts_count: settings.courts,
        half_duration_minutes: settings.halfMinutes,
        halftime_duration_minutes: settings.halftimeMinutes,
        interval_between_matches_minutes: settings.intervalMinutes,
      },
      { onConflict: 'tournament_id' }
    )
    if (settingsError) return settingsError.message
    const { data: existingFixtureRows, error: lookupError } = await supabase.from('fixtures').select('date_number').eq('tournament_id', tournament.id)
    if (lookupError) return lookupError.message
    const nextDate = Math.max(0, ...(existingFixtureRows ?? []).map((fixture) => Number(fixture.date_number) || 0)) + 1
    const generatedAt = new Date().toISOString()
    const { data: fixtures, error: fixtureError } = await supabase
      .from('fixtures')
      .insert(
        scheduleDates.map((date, index) => ({
          tournament_id: tournament.id,
          date_number: nextDate + index,
          calendar_date: date.calendarDate,
          stage: date.stage,
          recesses: date.recesses.length
            ? date.recesses.map((recess, recessIndex) => ({ id: `recess-${nextDate + index}-${recessIndex + 1}`, time: recess.time, label: `Receso · ${recess.minutes} min` }))
            : [{ id: `recess-${nextDate + index}-1`, time: null }],
          generated_at: generatedAt,
        }))
      )
      .select('id, date_number')
    if (fixtureError || !fixtures?.length) return fixtureError?.message || 'No se pudieron crear las fechas.'
    const fixtureByDate = new Map(fixtures.map((fixture) => [fixture.date_number, fixture.id]))
    const rows = scheduleDates.flatMap((date, index) =>
      date.matches.map((match, order) => ({
        fixture_id: fixtureByDate.get(nextDate + index),
        division_id: match.divisionId,
        fixture_order: order,
        local_team_id: match.localTeamId,
        visitor_team_id: match.visitorTeamId,
        court_number: match.court,
        scheduled_time: `${match.time}:00`,
      }))
    )
    const { error: matchesError } = await supabase.from('matches').insert(rows)
    if (matchesError) {
      await supabase
        .from('fixtures')
        .delete()
        .in(
          'id',
          fixtures.map((fixture) => fixture.id)
        )
      return matchesError.message
    }
    return null
  }

  function requestUpdateFixture(
    dateChanges: FixtureDateChange[],
    timeChanges: FixtureTimeChange[],
    matchChanges: FixtureMatchChange[],
    newMatches: FixtureNewMatch[] = [],
    deletedMatchIds: string[] = []
  ) {
    if (!dateChanges.length && !timeChanges.length && !matchChanges.length && !newMatches.length && !deletedMatchIds.length) return setMessage('No hay cambios nuevos para guardar.')
    const dateSummary = dateChanges.length ? `${dateChanges.length} fecha${dateChanges.length === 1 ? '' : 's'}` : ''
    const timeSummary = timeChanges.length ? `${timeChanges.length} horario${timeChanges.length === 1 ? '' : 's'}` : ''
    const matchSummary = matchChanges.length ? `${matchChanges.length} enfrentamiento${matchChanges.length === 1 ? '' : 's'}` : ''
    const addedSummary = newMatches.length ? `${newMatches.length} enfrentamiento${newMatches.length === 1 ? '' : 's'} agregado${newMatches.length === 1 ? '' : 's'}` : ''
    const deletedSummary = deletedMatchIds.length ? `${deletedMatchIds.length} enfrentamiento${deletedMatchIds.length === 1 ? '' : 's'} eliminado${deletedMatchIds.length === 1 ? '' : 's'}` : ''
    const summary = [dateSummary, timeSummary, matchSummary, addedSummary, deletedSummary].filter(Boolean).join(', ')
    queueOperation({
      title: 'Actualizar fixture',
      kind: 'update-fixture',
      payload: {
        dateChanges: JSON.stringify(dateChanges),
        timeChanges: JSON.stringify(timeChanges),
        matchChanges: JSON.stringify(matchChanges),
        newMatches: JSON.stringify(newMatches),
        deletedMatchIds: JSON.stringify(deletedMatchIds),
      },
      changes: [{ label: 'Fixture', before: 'Configuración actual', after: `${summary} modificados`, beforeValue: null, afterValue: summary }],
    })
    setShowOperationSave(true)
  }

  async function deleteFixture(dateNumber: number) {
    if (!supabase || !canManage) {
      setMessage('No tienes permisos para eliminar fixtures.')
      return
    }
    // Consulta la fecha directamente para incluir fixtures sin partidos asociados.
    const { data: fixtureRows, error: fixtureLookupError } = await supabase.from('fixtures').select('id').eq('tournament_id', tournament.id).eq('date_number', dateNumber)
    if (fixtureLookupError) {
      setMessage(fixtureLookupError.message)
      return
    }
    const fixtureIds = (fixtureRows ?? []).map((fixture) => fixture.id)
    if (!fixtureIds.length) {
      setMessage('No se encontró el fixture seleccionado.')
      return
    }
    const { error: matchesError } = await supabase.from('matches').delete().in('fixture_id', fixtureIds)
    if (matchesError) {
      setMessage(matchesError.message)
      return
    }
    const { error: fixtureError } = await supabase.from('fixtures').delete().in('id', fixtureIds)
    if (fixtureError) {
      setMessage(fixtureError.message)
      return
    }
    setMessage(`Fecha ${dateNumber} eliminada correctamente.`)
    await loadTournament()
  }

  return {
    queueOperation,
    requestScheduleFixture,
    performScheduleFixture,
    requestUpdateFixture,
    deleteFixture,
  }
}
