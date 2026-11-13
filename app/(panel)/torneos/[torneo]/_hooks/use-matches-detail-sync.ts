import { useEffect } from 'react';
import type { MatchesVm } from './matches-vm';
import { supabase } from '../../../../../lib/supabase';
import { emptyEventStats, secondsForMatch, secondsFromMatch } from '../_components/utils';

// Detalle del partido seleccionado: carga, actualización en vivo y cronómetro.
export function useMatchDetailSync(vm: MatchesVm) {
  const { away, awayTeamId, home, homeTeamId, isPaused, matchId, matches, period, players, refreshMatchDetails, secondsRef, selectedMatch, setChangeInId, setConfirmation, setEventRows, setEvents, setIndicatorType, setIsPaused, setMatchPlayers, setMatchStatus, setPeriod, setRunning, setScores, setSeconds, setSelectedPlayerId, setSubstitutions, setSyncError } = vm
  useEffect(() => {
    if (!matchId || !selectedMatch) {
      setScores({ home: 0, away: 0 });
      setEvents(emptyEventStats());
      setEventRows([]);
      setSubstitutions([]);
      setMatchPlayers([]);
      setSeconds(0);
      setRunning(false);
      setIsPaused(false);
      setMatchStatus("scheduled");
      setPeriod("first_half");
      return;
    }

    const initialSeconds = secondsForMatch(selectedMatch);
    setScores({
      home: selectedMatch.localScore ?? 0,
      away: selectedMatch.visitorScore ?? 0,
    });
    setSeconds(initialSeconds);
    secondsRef.current = initialSeconds;
    setIsPaused(Boolean(selectedMatch.isPaused));
    setMatchStatus(selectedMatch.status ?? "scheduled");
    setPeriod(selectedMatch.period ?? "first_half");
    setRunning(selectedMatch.status === "live" && !selectedMatch.isPaused);
    setConfirmation(null);
    setSelectedPlayerId(null);
    setIndicatorType(null);
    setChangeInId("");

    const refresh = async () => {
      if (!supabase) return;
      const { data, error } = await supabase
        .from("matches")
        .select("local_score,visitor_score,status,period,is_paused,started_at,elapsed_seconds")
        .eq("id", matchId)
        .maybeSingle();

      if (error) {
        setSyncError(error.message);
      } else if (data) {
        setSyncError("");
        setScores({
          home: data.local_score ?? 0,
          away: data.visitor_score ?? 0,
        });
        setIsPaused(Boolean(data.is_paused));
        setMatchStatus(data.status ?? "scheduled");
        setPeriod(data.period ?? "first_half");
        setRunning(data.status === "live" && !data.is_paused);
        setSeconds(secondsFromMatch(data));
      }

      if (selectedMatch.fixtureId) {
        const { data: rosterRows, error: rosterError } = await supabase
          .from("fixture_players")
          .select("team_id,player_id,shirt_number,is_substitute,players(full_name)")
          .eq("fixture_id", selectedMatch.fixtureId)
          .in("team_id", [homeTeamId, awayTeamId].filter(Boolean));

        if (!rosterError && rosterRows?.length) {
          setMatchPlayers(
            rosterRows.map((row: any) => ({
              id: row.player_id,
              teamId: row.team_id,
              name: row.players?.full_name ?? "Jugador sin nombre",
              number: row.shirt_number,
              isSubstitute: row.is_substitute,
            })),
          );
        } else {
          setMatchPlayers(
            players.filter(
              (player) =>
                player.teamId === homeTeamId || player.teamId === awayTeamId,
            ),
          );
        }
      }

      await refreshMatchDetails(matchId);
    };

    void refresh();
    const polling = window.setInterval(() => {
      void refresh();
    }, 2000);

    const channel = supabase
      ?.channel(`match-details-${matchId}`)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "matches", filter: `id=eq.${matchId}` }, (payload) => {
        const updated = payload.new as {
          local_score?: number;
          visitor_score?: number;
          status?: string;
          period?: "first_half" | "second_half";
          is_paused?: boolean;
          started_at?: string | null;
          elapsed_seconds?: number;
        };
        setScores({
          home: updated.local_score ?? 0,
          away: updated.visitor_score ?? 0,
        });
        setIsPaused(Boolean(updated.is_paused));
        setMatchStatus(updated.status ?? "scheduled");
        setPeriod(updated.period ?? "first_half");
        setRunning(updated.status === "live" && !updated.is_paused);
        setSeconds(secondsFromMatch(updated));
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "match_events", filter: `match_id=eq.${matchId}` }, () => {
        void refreshMatchDetails(matchId);
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "substitution_requests", filter: `match_id=eq.${matchId}` }, () => {
        void refreshMatchDetails(matchId);
      })
      .subscribe();

    return () => {
      window.clearInterval(polling);
      if (channel) void supabase?.removeChannel(channel);
    };
  }, [matchId]);
}
