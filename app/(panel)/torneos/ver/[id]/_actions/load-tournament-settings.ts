import type { useTournamentState } from '../_hooks/use-tournament-state'
import type { TournamentPayload } from '../_lib/types'
import { basketball } from '../../../../../../lib/basketball'
import { footballTiebreakSummary, isFootballBracketModality, isFootballTiebreakMode } from '../../../../../../lib/football-knockout'
import { isLeagueFormat } from '../../../../../../lib/league'

// Ajustes de competencia del torneo: límites, puntos, formato de liga y fechas guardadas.
export function applyCompetitionSettings(
  estado: ReturnType<typeof useTournamentState>,
  competitionSettings: any,
  normalizedPayload: TournamentPayload,
  fixtureRows: Array<{ id: string; date_number: number | string; stage: string | null }> | null
) {
  const { setMaxTeamsLimit, setMaxRosterLimit, setCompetitionFormat, setPointRules, setStageByFixture, setLeagueSettings, setStoredFixtureDates } = estado
  const basketballTournament = normalizedPayload.tournament?.discipline?.code === 'baloncesto' && normalizedPayload.tournament?.modality?.code === '3x3'
  setMaxTeamsLimit(basketballTournament ? basketball.teams : Number(competitionSettings?.max_teams) || null)
  setMaxRosterLimit(basketballTournament ? basketball.maxRoster : Number(competitionSettings?.max_roster_size) || null)
  setCompetitionFormat(competitionSettings?.competition_format || '')
  const footballRules = normalizedPayload.tournament?.discipline?.code === 'futbol'
  setPointRules({
    win: Number(competitionSettings?.points_for_win ?? (footballRules ? 3 : 4)),
    draw: Number(competitionSettings?.points_for_draw ?? (footballRules ? 1 : 2)),
    loss: Number(competitionSettings?.points_for_loss ?? 0),
  })
  setStageByFixture(Object.fromEntries((fixtureRows ?? []).map((fixture) => [fixture.id, fixture.stage || 'league'])))
  // Rugby sin configuración guardada: todos contra todos a una vuelta y tiempos de la modalidad.
  const sevens = normalizedPayload.tournament?.modality?.code !== 'xv'
  setLeagueSettings({
    format: isLeagueFormat(competitionSettings?.competition_format) ? competitionSettings.competition_format : 'round_robin',
    legs: Number(competitionSettings?.round_robin_legs) || 1,
    playoffTeams: [2, 8].includes(Number(competitionSettings?.qualifying_teams_per_group)) ? Number(competitionSettings.qualifying_teams_per_group) : 4,
    courts: Number(competitionSettings?.courts_count) || 1,
    halfMinutes: Number(competitionSettings?.half_duration_minutes) || (sevens ? 7 : 40),
    halftimeMinutes: competitionSettings?.halftime_duration_minutes ?? (sevens ? 2 : 10),
    intervalMinutes: competitionSettings?.interval_between_matches_minutes ?? 10,
    tiebreak:
      footballRules && isFootballBracketModality(normalizedPayload.tournament?.modality?.code)
        ? footballTiebreakSummary(
            isFootballTiebreakMode(competitionSettings?.tiebreak_mode) ? competitionSettings.tiebreak_mode : 'extra_time',
            Number(competitionSettings?.extra_half_minutes) || 5,
            Number(competitionSettings?.extra_halftime_minutes) || 0
          ).replace('Si hay empate: ', '')
        : undefined,
  })
  setStoredFixtureDates(
    Array.from(new Set((fixtureRows ?? []).map((fixture) => Number(fixture.date_number))))
      .filter(Number.isFinite)
      .sort((left, right) => left - right)
  )
}
