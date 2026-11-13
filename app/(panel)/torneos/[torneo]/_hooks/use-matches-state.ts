import { useEffect, useRef, useState } from 'react';
import { emptyEventStats } from '../_components/utils';
import type { EventStats, FixtureMatch, IndicatorType, MatchEventRecord, MatchPlayer, ScoreAction, SubstitutionRecord } from '../_components/types';

// Estado y valores derivados de la pestaña de partidos.
export function useMatchesState({ matches, players, canManage }: { matches: FixtureMatch[]; players: MatchPlayer[]; canManage: boolean }) {
  const [selectedMatchId, setSelectedMatchId] = useState(matches[0]?.id ?? "");
  const [scores, setScores] = useState({ home: 0, away: 0 });
  const [events, setEvents] = useState<EventStats>(emptyEventStats());
  const [eventRows, setEventRows] = useState<MatchEventRecord[]>([]);
  const [substitutions, setSubstitutions] = useState<SubstitutionRecord[]>([]);
  const [matchPlayers, setMatchPlayers] = useState<MatchPlayer[]>(players);
  const [seconds, setSeconds] = useState(0);
  const secondsRef = useRef(0);
  const [running, setRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [matchStatus, setMatchStatus] = useState("scheduled");
  const [period, setPeriod] = useState<"first_half" | "second_half">(
    "first_half",
  );
  const [syncError, setSyncError] = useState("");
  const [confirmation, setConfirmation] = useState<"start" | "finish" | null>(null);
  const [finishConfirmation, setFinishConfirmation] = useState("");
  const [pendingScore, setPendingScore] = useState<{
    side: "home" | "away";
    action: ScoreAction;
  } | null>(null);
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);
  const [indicatorType, setIndicatorType] = useState<IndicatorType | "change" | null>(null);
  const [indicatorReason, setIndicatorReason] = useState("");
  const [changeInId, setChangeInId] = useState("");
  const [busy, setBusy] = useState(false);

  const selectedMatch = matches.find((item) => item.id === selectedMatchId) ?? matches[0];
  const matchId = selectedMatch?.id;
  const home = selectedMatch?.local ?? "Equipo local";
  const away = selectedMatch?.visitor ?? "Equipo visitante";
  const homeTeamId = selectedMatch?.localTeamId;
  const awayTeamId = selectedMatch?.visitorTeamId;
  const rosterPlayers = matchPlayers.length ? matchPlayers : players;
  const selectedPlayer = rosterPlayers.find(
    (player) => player.id === selectedPlayerId,
  );
  const changedInIds = new Set(
    substitutions
      .map((substitution) => substitution.playerInId)
      .filter((playerId): playerId is string => Boolean(playerId)),
  );
  const changedOutIds = new Set(
    substitutions
      .map((substitution) => substitution.playerOutId)
      .filter((playerId): playerId is string => Boolean(playerId)),
  );


  return {
    matches,
    players,
    canManage,
    selectedMatchId,
    setSelectedMatchId,
    scores,
    setScores,
    events,
    setEvents,
    eventRows,
    setEventRows,
    substitutions,
    setSubstitutions,
    matchPlayers,
    setMatchPlayers,
    seconds,
    setSeconds,
    secondsRef,
    running,
    setRunning,
    isPaused,
    setIsPaused,
    matchStatus,
    setMatchStatus,
    period,
    setPeriod,
    syncError,
    setSyncError,
    confirmation,
    setConfirmation,
    finishConfirmation,
    setFinishConfirmation,
    pendingScore,
    setPendingScore,
    selectedPlayerId,
    setSelectedPlayerId,
    indicatorType,
    setIndicatorType,
    indicatorReason,
    setIndicatorReason,
    changeInId,
    setChangeInId,
    busy,
    setBusy,
    selectedMatch,
    matchId,
    home,
    away,
    homeTeamId,
    awayTeamId,
    rosterPlayers,
    selectedPlayer,
    changedInIds,
    changedOutIds,
  }
}
