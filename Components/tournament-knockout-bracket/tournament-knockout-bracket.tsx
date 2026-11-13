'use client'

import { LegacyTournamentKnockoutBracket } from './legacy-tournament-knockout-bracket/legacy-tournament-knockout-bracket';

export function TournamentKnockoutBracket(props: Parameters<typeof LegacyTournamentKnockoutBracket>[0] & { discipline?: string; tournamentName?: string }) {
  return <LegacyTournamentKnockoutBracket {...props} />
}
