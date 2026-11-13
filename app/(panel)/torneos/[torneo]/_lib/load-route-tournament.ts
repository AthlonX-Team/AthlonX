import type { Dispatch, SetStateAction } from 'react';
import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';
import { supabase } from '../../../../../lib/supabase';
import type { FixtureMatch, MatchPlayer, Team, Tournament } from '../_components/types';
import { emptyTournamentReportStats } from '../_components/utils';
// Carga el torneo público por su slug: datos generales, equipos, partidos y reporte.
export async function loadRouteTournament({ slug, router, setTournament, setCurrentUserId }: { slug: string; router: AppRouterInstance; setTournament: Dispatch<SetStateAction<Tournament | null>>; setCurrentUserId: Dispatch<SetStateAction<string | null>> }) {
  const { data: userData } = await supabase.auth.getUser();
  setCurrentUserId(userData.user?.id ?? null);
  const { data } = await supabase
    .from("tournaments")
    .select("id,name,status,season,start_date,end_date,cover_url,location,created_by,discipline_id,modality_id")
    .eq("slug", slug)
    .maybeSingle();
  if (!data) return;
  if (data.discipline_id && data.modality_id) {
    const [{ data: sport }, { data: modality }] = await Promise.all([
      supabase.from('disciplines').select('code').eq('id', data.discipline_id).maybeSingle(),
      supabase.from('sport_modalities').select('code').eq('id', data.modality_id).maybeSingle(),
    ]);
    if (sport?.code === 'baloncesto' && modality?.code === '3x3') {
      router.replace(`/torneos/ver/${data.id}`);
      return;
    }
  }
  const { data: divisionRows } = await supabase
    .from("tournament_divisions")
    .select("id,name,sort_order")
    .eq("tournament_id", data.id)
    .order("sort_order");
  const { data: links } = await supabase
    .from("tournament_teams")
    .select(
      "team_id,division_id,teams(name,logo_url),tournament_divisions(name)",
    )
    .eq("tournament_id", data.id);
  const teams = (links ?? [])
    .map((link: any) => ({
      name: link.teams?.name ?? "",
      id: link.team_id,
      divisionId: link.division_id,
      logo: link.teams?.logo_url ?? null,
      division: link.tournament_divisions?.name ?? "Sin división",
    }))
    .filter((team: Team) => team.name);
  const teamIds = teams
    .map((team) => team.id)
    .filter((teamId): teamId is string => Boolean(teamId));
  const { data: playerRows } = teamIds.length
    ? await supabase
        .from("team_players")
        .select("team_id,player_id,is_substitute,players(id,full_name,shirt_number)")
        .in("team_id", teamIds)
    : { data: [] };
  const players = (playerRows ?? [])
    .map((row: any) => ({
      id: row.player_id,
      teamId: row.team_id,
      name: row.players?.full_name ?? "",
      number: row.players?.shirt_number ?? null,
      isSubstitute: row.is_substitute ?? false,
    }))
    .filter((player: MatchPlayer) => player.id && player.name);
  const { data: fixtureRows } = await supabase
    .from("fixtures")
    .select("id,date_number,calendar_date,is_locked")
    .eq("tournament_id", data.id)
    .order("date_number");
  const fixtureIds = (fixtureRows ?? []).map((fixture) => fixture.id);
  const { data: matchRows } = fixtureIds.length
    ? await supabase
        .from("matches")
        .select("id,fixture_id,scheduled_time,local_score,visitor_score,status,period,is_paused,started_at,elapsed_seconds,local_team_id,visitor_team_id,match_phase,overtime_minutes,overtime_started_at,teams!matches_local_team_id_fkey(name,logo_url),visitor:teams!matches_visitor_team_id_fkey(name,logo_url),tournament_divisions(name)")
        .in("fixture_id", fixtureIds)
    : { data: [] };
  const matchIds = (matchRows ?? [])
    .map((match: any) => match.id)
    .filter((matchId: unknown): matchId is string => Boolean(matchId));
  const [{ data: eventRows }, { data: substitutionRows }] = matchIds.length
    ? await Promise.all([
        supabase
          .from("match_events")
          .select("event_type")
          .in("match_id", matchIds),
        supabase
          .from("substitution_requests")
          .select("id")
          .in("match_id", matchIds)
          .eq("status", "completed"),
      ])
    : [{ data: [] }, { data: [] }];
  const reportStats = (eventRows ?? []).reduce(
    (stats, event: { event_type?: string }) => {
      if (event.event_type === "try") stats.tries += 1;
      if (event.event_type === "conversion") stats.conversions += 1;
      if (event.event_type === "yellow_card") stats.yellowCards += 1;
      if (event.event_type === "red_card") stats.redCards += 1;
      if (event.event_type === "injured") stats.injuries += 1;
      if (event.event_type === "concussion") stats.concussions += 1;
      return stats;
    },
    emptyTournamentReportStats(),
  );
  reportStats.substitutions = substitutionRows?.length ?? 0;
  const fixture = (matchRows ?? []).map((match: any) => ({
    id: match.id,
    fixtureId: match.fixture_id,
    localTeamId: match.local_team_id,
    visitorTeamId: match.visitor_team_id,
    calendarDate: fixtureRows?.find((item) => item.id === match.fixture_id)?.calendar_date ?? null,
    fixtureLocked: fixtureRows?.find((item) => item.id === match.fixture_id)?.is_locked ?? false,
    date: fixtureRows?.find((item) => item.id === match.fixture_id)?.date_number ?? 0,
    division: match.tournament_divisions?.name ?? "Sin división",
    local: match.teams?.name ?? "",
    visitor: match.visitor?.name ?? "",
    time: match.scheduled_time ?? undefined,
    localScore: match.local_score ?? 0,
    visitorScore: match.visitor_score ?? 0,
    status: match.status ?? "scheduled",
    period: match.period ?? "first_half",
    isPaused: match.is_paused ?? false,
    startedAt: match.started_at ?? null,
    elapsedSeconds: match.elapsed_seconds ?? 0,
    matchPhase: match.match_phase ?? "regular",
    overtimeMinutes: match.overtime_minutes ?? undefined,
    overtimeStartedAt: match.overtime_started_at ?? null,
  })).filter((match: FixtureMatch) => match.local && match.visitor);
  setTournament({
    id: data.id,
    name: data.name,
    status: data.status,
    season: String(data.season ?? ""),
    cover: data.cover_url ?? "",
    location: data.location ?? "",
    startDate: data.start_date ?? undefined,
    endDate: data.end_date ?? undefined,
    teams,
    divisionRows: (divisionRows ?? []).map((division) => ({ id: division.id, name: division.name, sortOrder: division.sort_order })),
    fixture,
    fixtureDates: (fixtureRows ?? []).map((fixture) => ({
      id: fixture.id,
      date: fixture.date_number,
      calendarDate: fixture.calendar_date ?? null,
      isLocked: fixture.is_locked ?? false,
    })),
    players,
    createdBy: data.created_by,
    reportStats,
  });
}
