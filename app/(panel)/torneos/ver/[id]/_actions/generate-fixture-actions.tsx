import { supabase } from '../../../../../../lib/supabase';
import { addMinutesToTime, addWeeksToDate, buildFootballDivisionSchedule, buildRugbyDivisionSchedule, orderDivisionSchedules } from '../_lib/fixture-helpers';
import { AutomaticDivisionConfig, ManualPairing, PendingOperation } from '../_lib/types';
import type { useTournamentData } from '../_hooks/use-tournament-data';
import type { createTournamentBase } from './tournament-base';
import type { createSettingsActions } from './settings-actions';
import type { createFixtureQueueActions } from './fixture-queue-actions';

export function createGenerateFixtureActions(ctx: ReturnType<typeof useTournamentData> & ReturnType<typeof createTournamentBase> & ReturnType<typeof createSettingsActions> & ReturnType<typeof createFixtureQueueActions>) {
  const { canManage, competitionFormat, data, error, isBasketball, matches, message, performScheduleFixture, teams, tournament, uniqueTeams } = ctx

  async function performGenerateFixture(operation: PendingOperation): Promise<string | null> {
    if (operation.payload.mode === 'schedule') return performScheduleFixture(operation)
    if (isBasketball) return 'Publica el cuadro desde Llaves para generar el fixture 3x3.'
    if (!supabase || !canManage) return 'No tienes permisos para generar fixtures.'
    if (uniqueTeams.length < 2) return 'Agrega al menos dos equipos antes de generar un fixture.'
    const selectedTeamIds = operation.payload.teamIds ? operation.payload.teamIds.split(',').filter(Boolean) : teams.map((team) => team.id)
    const mode = operation.payload.mode || 'automatic'
    const firstMatchTime = operation.payload.firstMatchTime || '08:00'
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(firstMatchTime)) return 'La hora inicial no es válida.'
    const requestedDateCount = mode === 'manual' ? 1 : Number(operation.payload.numberOfDates || 1)
    if (!Number.isInteger(requestedDateCount) || requestedDateCount < 1) return 'La cantidad de fechas no es válida.'
    const datePairings: ManualPairing[][] = Array.from({ length: requestedDateCount }, () => [])

    if (mode === 'manual') {
      const manualPairings = JSON.parse(operation.payload.pairings || '[]') as ManualPairing[]
      const pairsInDate = new Set<string>()
      const teamsInDate = new Set<string>()
      for (const pairing of manualPairings) {
        const localTeam = teams.find((team) => team.id === pairing.localTeamId)
        const visitorTeam = teams.find((team) => team.id === pairing.visitorTeamId)
        if (!localTeam || !visitorTeam || localTeam.id === visitorTeam.id) {
          return 'Todos los enfrentamientos manuales deben tener dos equipos válidos.'
        }
        if (localTeam.division_id !== pairing.divisionId
          || visitorTeam.division_id !== pairing.divisionId) {
          return 'Los equipos de un enfrentamiento deben pertenecer a la misma división.'
        }
        if (teamsInDate.has(localTeam.id) || teamsInDate.has(visitorTeam.id)) {
          return 'Un equipo no puede jugar dos veces en la misma fecha.'
        }
        const pairKey = [localTeam.id, visitorTeam.id].sort().join(':')
        if (pairsInDate.has(pairKey)) return 'Ese enfrentamiento está repetido en la fecha.'
        if (competitionFormat === 'quick_league' && matches.some((match) => {
          const existingKey = [match.local_team_id, match.visitor_team_id].sort().join(':')
          return match.division_id === pairing.divisionId && existingKey === pairKey
        })) {
          return 'Ese enfrentamiento ya existe en otra fecha del todos contra todos.'
        }
        pairsInDate.add(pairKey)
        teamsInDate.add(localTeam.id)
        teamsInDate.add(visitorTeam.id)
      }
      datePairings[0].push(...manualPairings)
    } else {
      const configuredDivision = JSON.parse(operation.payload.divisionConfigs || '[]') as AutomaticDivisionConfig[]
      const divisionSchedules: ManualPairing[][][] = []
      for (const division of data.divisions) {
        const divisionTeams = teams.filter((team) => selectedTeamIds.includes(team.id) && team.division_id === division.id)
        const config = configuredDivision.find((item) => item.divisionId === division.id)
        const requestedMatches = config?.matchesPerTeam ?? config?.matchesPerDate ?? Math.max(divisionTeams.length - 1, 0)
        if (!Number.isInteger(requestedMatches) || requestedMatches < 0 || requestedMatches > Math.max(divisionTeams.length - 1, 0)) return `${division.name} tiene una cantidad inválida de partidos por equipo.`
        if ((divisionTeams.length * requestedMatches) % 2 !== 0) return `${division.name} necesita una cantidad par de participaciones.`
        if (competitionFormat === 'quick_league'
          && requestedMatches * requestedDateCount > Math.max(divisionTeams.length - 1, 0)) {
          return `${division.name} no puede completar todos los enfrentamientos en esas fechas.`
        }
        const minimumDates = requestedMatches > 0 ? 1 : 0
        if (requestedDateCount < minimumDates) return `${division.name} necesita al menos ${minimumDates} fechas.`
        const sportCode = data.tournament?.discipline?.code
        const scheduleBuilder = sportCode === 'futbol' ? buildFootballDivisionSchedule : sportCode === 'rugby' ? buildRugbyDivisionSchedule : null
        if (!scheduleBuilder) return 'Esta disciplina todavía no tiene generador de fixtures.'
        const schedule = scheduleBuilder(
          division.id,
          divisionTeams.map((team) => team.id),
          requestedMatches,
          requestedDateCount,
        )
        if (!schedule) return `No se pudo distribuir aleatoriamente los partidos de ${division.name} en las fechas indicadas.`
        divisionSchedules.push(schedule)
      }
      const orderedDates = orderDivisionSchedules(divisionSchedules, requestedDateCount)
      if (!orderedDates) return 'No se pudo ordenar los partidos sin que un equipo juegue dos veces seguidas. Ajusta la cantidad de partidos, agrega otra división o utiliza un receso manual.'
      orderedDates.forEach((pairings, dateIndex) => datePairings[dateIndex].push(...pairings))
    }

    const totalPairings = datePairings.reduce((total, pairings) => total + pairings.length, 0)
    if (!totalPairings) return 'No se generaron enfrentamientos con la configuración indicada.'
    const { data: competitionSettings } = await supabase
      .from('tournament_competition_settings')
      .select('courts_count, max_teams, half_duration_minutes, halftime_duration_minutes, interval_between_matches_minutes')
      .eq('tournament_id', tournament.id)
      .maybeSingle()
    const courtsCount = Math.max(1, Number(competitionSettings?.courts_count || 1))
    const { data: modalityRules } = tournament.modality?.id
      ? await supabase
          .from('sport_modality_rules')
          .select('half_duration_minutes, halftime_duration_minutes')
          .eq('modality_id', tournament.modality.id)
          .maybeSingle()
      : { data: null }
    const maxTeams = Number(competitionSettings?.max_teams || 0)
    if (maxTeams > 0 && selectedTeamIds.length > maxTeams) {
      return `Este torneo permite un máximo de ${maxTeams} equipos.`
    }
    const halfDuration = Number(
      competitionSettings?.half_duration_minutes
      ?? modalityRules?.half_duration_minutes
      ?? 0,
    )
    const halftimeDuration = Number(
      competitionSettings?.halftime_duration_minutes
      ?? modalityRules?.halftime_duration_minutes
      ?? 0,
    )
    const intervalDuration = Number(
      competitionSettings?.interval_between_matches_minutes ?? 10,
    )
    const matchInterval = halfDuration > 0
      ? halfDuration * 2 + halftimeDuration + intervalDuration
      : intervalDuration
    // Consulta las fechas reales para evitar colisiones con fechas vacías o pendientes.
    const { data: existingFixtureRows, error: existingFixturesError } = await supabase
      .from('fixtures')
      .select('date_number')
      .eq('tournament_id', tournament.id)
      .order('date_number', { ascending: false })
    if (existingFixturesError) return existingFixturesError.message
    const lastFixtureDate = Math.max(
      0,
      ...(existingFixtureRows ?? []).map((fixture) => Number(fixture.date_number) || 0),
    )
    const nextDate = lastFixtureDate + 1
    const generatedAt = new Date().toISOString()
    const fixtureRows = datePairings.map((_, index) => ({ tournament_id: tournament.id, date_number: nextDate + index, calendar_date: addWeeksToDate(tournament.start_date, index), recesses: [{ id: `recess-${nextDate + index}-1`, time: null }], generated_at: generatedAt }))
    const { data: fixtures, error: fixtureError } = await supabase.from('fixtures').insert(fixtureRows).select('id, date_number')
    if (fixtureError || !fixtures?.length) return fixtureError?.message || 'No se pudieron crear las fechas.'

    const fixtureByDate = new Map(fixtures.map((fixture) => [fixture.date_number, fixture.id]))
    const pairs = datePairings.flatMap((pairings, index) => pairings.map((pairing, pairingIndex) => ({
      fixture_id: fixtureByDate.get(nextDate + index),
      division_id: pairing.divisionId,
      fixture_order: pairingIndex,
      local_team_id: pairing.localTeamId,
      visitor_team_id: pairing.visitorTeamId,
      court_number: (pairingIndex % courtsCount) + 1,
      scheduled_time: addMinutesToTime(
        firstMatchTime,
        Math.floor(pairingIndex / courtsCount) * matchInterval,
      ),
    })))
    const { error: matchesError } = await supabase.from('matches').insert(pairs)
    if (matchesError) {
      await supabase.from('fixtures').delete().in('id', fixtures.map((fixture) => fixture.id))
      return matchesError.message
    }
    return null
  }


  return {
    performGenerateFixture,
  }
}
