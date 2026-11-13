import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { BracketMatch, ManualPairing, Match, MatchEvent, Stage, Team } from '../types';
import { createManualPairings, nextPowerOfTwo, stageName } from '../utils';
import { createLegacytournamentknockoutbracketPart1 } from './actions/legacy-tournament-knockout-bracket/part-1';
import { createLegacytournamentknockoutbracketPart2 } from './actions/legacy-tournament-knockout-bracket/part-2';
import { createLegacytournamentknockoutbracketPart3 } from './actions/legacy-tournament-knockout-bracket/part-3';
import { createLegacytournamentknockoutbracketPart4 } from './actions/legacy-tournament-knockout-bracket/part-4';
import { createLegacytournamentknockoutbracketPart5 } from './actions/legacy-tournament-knockout-bracket/part-5';
import { useLegacytournamentknockoutbracketState } from './_hooks/use-legacy-tournament-knockout-bracket-state';
import { useLegacytournamentknockoutbracketSync } from './_hooks/use-legacy-tournament-knockout-bracket-sync';
import { LegacytournamentknockoutbracketBlock1 } from './sections/legacy-tournament-knockout-bracket/block-1';
import { LegacytournamentknockoutbracketBlock2 } from './sections/legacy-tournament-knockout-bracket/block-2';
import { LegacytournamentknockoutbracketBlock3 } from './sections/legacy-tournament-knockout-bracket/block-3';

export function LegacyTournamentKnockoutBracket({
  tournamentId,
  teams,
  matches,
  events,
  canManage,
  footballEight = false,
  discipline,
  generationMode: forcedMode,
}: {
  tournamentId: string
  teams: Team[]
  matches: Match[]
  events: MatchEvent[]
  canManage: boolean
  footballEight?: boolean
  discipline?: string
  // Lo fija el Generador; sin este valor la llave muestra su propio selector.
  generationMode?: 'automatic' | 'manual'
}) {
  const estado = useLegacytournamentknockoutbracketState({ tournamentId, teams, matches, events, canManage, footballEight, discipline, generationMode: forcedMode })
  const r0 = createLegacytournamentknockoutbracketPart1({ ...estado })
  const r1 = createLegacytournamentknockoutbracketPart2({ ...estado, ...r0 })
  const r2 = createLegacytournamentknockoutbracketPart3({ ...estado, ...r0, ...r1 })
  const r3 = createLegacytournamentknockoutbracketPart4({ ...estado, ...r0, ...r1, ...r2 })
  const r4 = createLegacytournamentknockoutbracketPart5({ ...estado, ...r0, ...r1, ...r2, ...r3 })
  const todo = { ...estado, ...r0, ...r1, ...r2, ...r3, ...r4 }

  useLegacytournamentknockoutbracketSync(todo)
  return (
<section className="rounded-[5px] border border-[#29485d] bg-[#0b1d2c] p-5 sm:p-8">
      <LegacytournamentknockoutbracketBlock1 vm={todo} />
      <LegacytournamentknockoutbracketBlock2 vm={todo} />
      <LegacytournamentknockoutbracketBlock3 vm={todo} />
      </section>
  )
}
