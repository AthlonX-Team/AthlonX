import { supabase } from '../../../../../../lib/supabase';
import type { usePlayersState } from '../../_hooks/use-players-state';

export function createPlayersRoster(ctx: ReturnType<typeof usePlayersState>) {
  const { error, isSubstitute, message, selectedFixtureId, selectedTeamId, setEditingPlayerIds, setError, setLoading, setRoster } = ctx

  const loadRoster = async () => {
    if (!supabase || !selectedFixtureId || !selectedTeamId) {
      setRoster([]);
      setEditingPlayerIds(new Set());
      return;
    }

    setLoading(true);
    const { data, error: rosterError } = await supabase
      .from("fixture_players")
      .select("id,team_id,player_id,shirt_number,is_substitute,players(full_name)")
      .eq("fixture_id", selectedFixtureId)
      .eq("team_id", selectedTeamId)
      .order("shirt_number");

    if (rosterError) {
      setError(rosterError.message);
      setRoster([]);
      setEditingPlayerIds(new Set());
    } else {
      setError("");
      setRoster(
        (data ?? [])
          .map((row: any) => ({
            id: row.id,
            playerId: row.player_id,
            teamId: row.team_id,
            name: row.players?.full_name ?? "Jugador sin nombre",
            number: row.shirt_number,
            isSubstitute: row.is_substitute,
          }))
          .filter((player) => player.name),
      );
      setEditingPlayerIds(new Set());
    }

    setLoading(false);
  };

  return {
    loadRoster,
  }
}
