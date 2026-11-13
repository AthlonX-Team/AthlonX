'use client'

import { EventStatValues, EventStats, FixtureMatch, IndicatorType, MatchEventRecord, ScoreAction, StandingRow, Team, TournamentReportStats } from './types';

export const emptyEventStats = (): EventStats => {
  const values: EventStatValues = {
    try: 0,
    conversion: 0,
    yellow_card: 0,
    red_card: 0,
    injured: 0,
    concussion: 0,
  };

  return {
    home: { ...values },
    away: { ...values },
  };
};
export const isIndicatorType = (
  eventType: ScoreAction | IndicatorType,
): eventType is IndicatorType =>
  eventType === "yellow_card" ||
  eventType === "red_card" ||
  eventType === "injured" ||
  eventType === "concussion";
export const buildEventStats = (
  rows: MatchEventRecord[],
  homeTeamId?: string,
  awayTeamId?: string,
): EventStats => {
  const stats = emptyEventStats();

  rows.forEach((row) => {
    const side =
      row.teamId === homeTeamId
        ? "home"
        : row.teamId === awayTeamId
          ? "away"
          : null;

    if (side) {
      stats[side][row.eventType] += 1;
    }
  });

  return stats;
};
export const secondsFromMatch = (match: {
  status?: string;
  is_paused?: boolean;
  started_at?: string | null;
  elapsed_seconds?: number | null;
}) => {
  const elapsedSeconds = match.elapsed_seconds ?? 0;

  if (match.status !== "live" || match.is_paused || !match.started_at) {
    return elapsedSeconds;
  }

  return Math.max(
    0,
    elapsedSeconds +
      Math.floor((Date.now() - new Date(match.started_at).getTime()) / 1000),
  );
};
export const secondsForMatch = (match?: FixtureMatch) => {
  const elapsedSeconds = match?.elapsedSeconds ?? 0;

  if (match?.status !== "live" || match.isPaused || !match.startedAt) {
    return elapsedSeconds;
  }

  return Math.max(
    0,
    elapsedSeconds +
      Math.floor((Date.now() - new Date(match.startedAt).getTime()) / 1000),
  );
};
export const formatDateRange = (start?: string, end?: string) =>
  start && end
    ? `${new Date(`${start}T00:00:00`).toLocaleDateString("es-PA", { day: "numeric", month: "short" })} - ${new Date(`${end}T00:00:00`).toLocaleDateString("es-PA", { day: "numeric", month: "short", year: "numeric" })}`
    : "Fechas por definir";
export const logoFor = (name: string) =>
  name === "Titanes"
    ? "/equipos/Titanes.png"
    : name === "Cuervos"
      ? "/equipos/cuervos.png"
      : "";
export const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
export const timeLabel = (time?: string) => {
  if (!time) return "Por definir";
  const [hour, minute] = time.split(":").map(Number);
  return Number.isFinite(hour)
    ? `${hour > 12 ? hour - 12 : hour || 12}:${String(minute || 0).padStart(2, "0")} ${hour >= 12 ? "PM" : "AM"}`
    : time;
};
export const emptyTournamentReportStats = (): TournamentReportStats => ({
  tries: 0,
  conversions: 0,
  penalties: 0,
  yellowCards: 0,
  redCards: 0,
  injuries: 0,
  concussions: 0,
  substitutions: 0,
});
export function buildStandings(teams: Team[], matches: FixtureMatch[]): StandingRow[] {
  const rows = teams.map((team) => ({ team, points: 0, played: 0, wins: 0, draws: 0, losses: 0, for: 0, against: 0 }));

  matches.filter((match) => match.status === "finished").forEach((match) => {
    const local = rows.find((row) => row.team.id === match.localTeamId);
    const visitor = rows.find((row) => row.team.id === match.visitorTeamId);
    if (!local || !visitor) return;

    const localScore = match.localScore ?? 0;
    const visitorScore = match.visitorScore ?? 0;
    local.played += 1;
    visitor.played += 1;
    local.for += localScore;
    local.against += visitorScore;
    visitor.for += visitorScore;
    visitor.against += localScore;

    if (localScore === visitorScore) {
      local.points += 1;
      visitor.points += 1;
      local.draws += 1;
      visitor.draws += 1;
    } else if (localScore > visitorScore) {
      local.points += 3;
      local.wins += 1;
      visitor.losses += 1;
    } else {
      visitor.points += 3;
      visitor.wins += 1;
      local.losses += 1;
    }
  });

  return rows.sort((first, second) => second.points - first.points || (second.for - second.against) - (first.for - first.against) || second.for - first.for || first.team.name.localeCompare(second.team.name));
}
