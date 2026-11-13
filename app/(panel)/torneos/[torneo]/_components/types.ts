'use client'

export type Team = { id?: string; divisionId?: string; name: string; division: string; logo?: string | null };
export type FixtureMatch = {
  id?: string;
  fixtureId?: string;
  date: number;
  calendarDate?: string | null;
  fixtureLocked?: boolean;
  division: string;
  local: string;
  visitor: string;
  time?: string;
  localScore?: number;
  visitorScore?: number;
  status?: string;
  period?: "first_half" | "second_half";
  isPaused?: boolean;
  startedAt?: string | null;
  elapsedSeconds?: number;
  localTeamId?: string;
  visitorTeamId?: string;
  matchPhase?: string;
  overtimeMinutes?: number;
  overtimeStartedAt?: string | null;
};
export type FixtureDate = {
  id: string;
  date: number;
  calendarDate?: string | null;
  isLocked: boolean;
};
export type TournamentDivision = { id: string; name: string; sortOrder: number };
export type MatchPlayer = {
  id: string;
  teamId: string;
  name: string;
  number?: number | null;
  isSubstitute: boolean;
};
export type FixtureRosterPlayer = {
  id: string;
  playerId: string;
  teamId: string;
  name: string;
  number: number;
  isSubstitute: boolean;
};
export type IndicatorType = "yellow_card" | "red_card" | "injured" | "concussion";
export type ScoreAction = "try" | "conversion";
export type MatchEventRecord = {
  id: string;
  teamId: string;
  playerId?: string | null;
  eventType: ScoreAction | IndicatorType;
  points: number;
  reason?: string | null;
  matchSecond?: number | null;
};
export type SubstitutionRecord = {
  id: string;
  teamId: string;
  playerOutId?: string | null;
  playerInId?: string | null;
  status: string;
};
export type TournamentReportStats = {
  tries: number;
  conversions: number;
  penalties: number;
  yellowCards: number;
  redCards: number;
  injuries: number;
  concussions: number;
  substitutions: number;
};
export type EventStatValues = Record<ScoreAction | IndicatorType, number>;
export type EventStats = {
  home: EventStatValues;
  away: EventStatValues;
};
export type Tournament = {
  id?: string;
  name: string;
  status: string;
  season: string;
  cover: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  teams: Team[];
  divisionRows: TournamentDivision[];
  fixture: FixtureMatch[];
  fixtureDates: FixtureDate[];
  players: MatchPlayer[];
  createdBy?: string;
  reportStats: TournamentReportStats;
};
export type StandingRow = {
  team: Team;
  points: number;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  for: number;
  against: number;
};
export type PlannedMatch = {
  date: number;
  division: string;
  local: Team;
  visitor: Team;
};
export type RoundRobinPair = {
  round: number;
  division: string;
  local: Team;
  visitor: Team;
};
