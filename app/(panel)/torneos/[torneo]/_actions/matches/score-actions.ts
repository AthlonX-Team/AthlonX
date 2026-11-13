import { supabase } from '../../../../../../lib/supabase';
import type { useMatchesState } from '../../_hooks/use-matches-state';
import type { createMatchClockDerived } from './clock-derived';
import type { createMatchRefresh } from './refresh';
import type { createMatchFlowActions } from './flow-actions';

export function createMatchScoreActions(ctx: ReturnType<typeof useMatchesState> & ReturnType<typeof createMatchClockDerived> & ReturnType<typeof createMatchRefresh> & ReturnType<typeof createMatchFlowActions>) {
  const { away, awayTeamId, changeInId, home, homeTeamId, indicatorReason, indicatorType, matchId, pendingScore, refreshMatchDetails, rosterPlayers, running, scores, secondsRef, selectedMatch, selectedPlayer, setBusy, setChangeInId, setIndicatorReason, setIndicatorType, setMatchPlayers, setPendingScore, setScores, setSelectedPlayerId, setSyncError, matches } = ctx

  const registerScore = async () => {
    if (!pendingScore || !supabase || !matchId || !selectedMatch || !running) return;
    const points = pendingScore.action === "try"
      ? 5
      : pendingScore.action === "conversion"
        ? 2
        : 3;
    const nextScores = {
      home: pendingScore.side === "home" ? scores.home + points : scores.home,
      away: pendingScore.side === "away" ? scores.away + points : scores.away,
    };
    const teamId = pendingScore.side === "home" ? homeTeamId : awayTeamId;
    const { data: userData } = await supabase.auth.getUser();

    setBusy(true);
    const { error: scoreError } = await supabase
      .from("matches")
      .update({
        local_score: nextScores.home,
        visitor_score: nextScores.away,
      })
      .eq("id", matchId);

    if (scoreError) {
      setSyncError(scoreError.message);
      setBusy(false);
      return;
    }

    if (teamId && userData.user) {
      const { error: eventError } = await supabase
        .from("match_events")
        .insert({
          match_id: matchId,
          team_id: teamId,
          event_type: pendingScore.action,
          points,
          match_second: secondsRef.current,
          created_by: userData.user.id,
        });
      if (eventError) setSyncError(eventError.message);
    }

    setScores(nextScores);
    setPendingScore(null);
    await refreshMatchDetails(matchId);
    setBusy(false);
  };

  const saveIndicator = async () => {
    if (!indicatorType || indicatorType === "change" || !indicatorReason.trim() || !selectedPlayer || !supabase || !matchId) return;
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;

    setBusy(true);
    const { error } = await supabase
      .from("match_events")
      .insert({
        match_id: matchId,
        team_id: selectedPlayer.teamId,
        player_id: selectedPlayer.id,
        event_type: indicatorType,
        points: 0,
        reason: indicatorReason.trim(),
        match_second: secondsRef.current,
        created_by: userData.user.id,
      });

    if (error) {
      setSyncError(error.message);
    } else {
      setIndicatorType(null);
      setIndicatorReason("");
      await refreshMatchDetails(matchId);
    }
    setBusy(false);
  };

  const performSubstitution = async () => {
    if (
      !selectedPlayer ||
      !changeInId ||
      !supabase ||
      !matchId ||
      !selectedMatch.fixtureId
    ) {
      return;
    }

    const substitute = rosterPlayers.find((player) => player.id === changeInId);
    if (!substitute) return;

    setBusy(true);
    const { error } = await supabase.rpc("complete_fixture_substitution", {
      p_match_id: matchId,
      p_fixture_id: selectedMatch.fixtureId,
      p_team_id: selectedPlayer.teamId,
      p_player_out_id: selectedPlayer.id,
      p_player_in_id: substitute.id,
    });

    if (error) {
      setSyncError(error.message);
    } else {
      setMatchPlayers((current) =>
        current.map((player) => {
          if (player.id === selectedPlayer.id) {
            return { ...player, isSubstitute: true };
          }

          if (player.id === substitute.id) {
            return { ...player, isSubstitute: false };
          }

          return player;
        }),
      );
      setSelectedPlayerId(null);
      setIndicatorType(null);
      setChangeInId("");
      await refreshMatchDetails(matchId);
    }
    setBusy(false);
  };

  return {
    registerScore,
    saveIndicator,
    performSubstitution,
  }
}
