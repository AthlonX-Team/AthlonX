import { supabase } from '../../../../../../lib/supabase';
import { FixtureRosterPlayer } from '../../_components/types';
import type { usePlayersState } from '../../_hooks/use-players-state';
import type { createPlayersRoster } from './roster';
import type { createPlayersAddAction } from './add-player';

export function createPlayersRosterActions(ctx: ReturnType<typeof usePlayersState> & ReturnType<typeof createPlayersRoster> & ReturnType<typeof createPlayersAddAction>) {
  const { editingPlayerIds, error, isSubstitute, message, setBusy, setEditingPlayerIds, setError, setMessage, setRoster, canManage } = ctx

  const savePlayer = async (player: FixtureRosterPlayer) => {
    if (!supabase || !canManage || !editingPlayerIds.has(player.id)) return;

    setBusy(true);
    setError("");
    const { error: saveError } = await supabase
      .from("fixture_players")
      .update({
        shirt_number: player.number,
        is_substitute: player.isSubstitute,
      })
      .eq("id", player.id);

    if (saveError) {
      setError(saveError.message);
    } else {
      setEditingPlayerIds((current) => {
        const next = new Set(current);
        next.delete(player.id);
        return next;
      });
      setMessage(`${player.name} actualizado.`);
    }

    setBusy(false);
  };

  const removePlayer = async (player: FixtureRosterPlayer) => {
    if (!supabase || !canManage) return;

    setBusy(true);
    setError("");
    const { data, error: removeError } = await supabase
      .from("fixture_players")
      .delete()
      .eq("id", player.id)
      .select("id");

    if (removeError) {
      setError(removeError.message);
    } else if (!data?.length) {
      setError("Supabase no eliminó al jugador de esta fecha.");
    } else {
      setRoster((current) => current.filter((item) => item.id !== player.id));
      setEditingPlayerIds((current) => {
        const next = new Set(current);
        next.delete(player.id);
        return next;
      });
      setMessage(`${player.name} eliminado de la fecha seleccionada.`);
    }

    setBusy(false);
  };

  return {
    savePlayer,
    removePlayer,
  }
}
