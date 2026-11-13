import { supabase } from '../../../../../../lib/supabase';
import { IndicatorType, ScoreAction } from '../../_components/types';
import { buildEventStats } from '../../_components/utils';
import type { useMatchesState } from '../../_hooks/use-matches-state';
import type { createMatchClockDerived } from './clock-derived';

export function createMatchRefresh(ctx: ReturnType<typeof useMatchesState> & ReturnType<typeof createMatchClockDerived>) {
  const { awayTeamId, homeTeamId, setEventRows, setEvents, setSubstitutions, setSyncError, matches } = ctx

  const refreshMatchDetails = async (currentMatchId: string) => {
    if (!supabase) return;

    const [eventResult, substitutionResult] = await Promise.all([
      supabase
        .from("match_events")
        .select("id,team_id,player_id,event_type,points,reason,match_second")
        .eq("match_id", currentMatchId)
        .order("created_at"),
      supabase
        .from("substitution_requests")
        .select("id,team_id,player_out_id,player_in_id,status")
        .eq("match_id", currentMatchId)
        .order("completed_at"),
    ]);

    if (eventResult.error) {
      setSyncError(eventResult.error.message);
    } else {
      const nextEvents = (eventResult.data ?? []).map((row: any) => ({
        id: row.id,
        teamId: row.team_id,
        playerId: row.player_id ?? null,
        eventType: row.event_type as ScoreAction | IndicatorType,
        points: row.points ?? 0,
        reason: row.reason ?? null,
        matchSecond: row.match_second ?? null,
      }));
      setEventRows(nextEvents);
      setEvents(buildEventStats(nextEvents, homeTeamId, awayTeamId));
    }

    if (substitutionResult.error) {
      setSyncError(substitutionResult.error.message);
    } else {
      setSubstitutions(
        (substitutionResult.data ?? []).map((row: any) => ({
          id: row.id,
          teamId: row.team_id,
          playerOutId: row.player_out_id ?? null,
          playerInId: row.player_in_id ?? null,
          status: row.status,
        })),
      );
    }
  };

  return {
    refreshMatchDetails,
  }
}
