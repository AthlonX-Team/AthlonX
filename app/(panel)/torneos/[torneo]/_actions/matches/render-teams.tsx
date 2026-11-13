import { Empty } from '../../_components/empty';
import type { useMatchesState } from '../../_hooks/use-matches-state';
import type { createMatchClockDerived } from './clock-derived';
import type { createMatchRefresh } from './refresh';
import type { createMatchFlowActions } from './flow-actions';
import type { createMatchScoreActions } from './score-actions';
import type { createMatchRenderHelpers } from './render-helpers';
import type { createMatchRenderPlayer } from './render-player';

export function createMatchRenderTeams(ctx: ReturnType<typeof useMatchesState> & ReturnType<typeof createMatchClockDerived> & ReturnType<typeof createMatchRefresh> & ReturnType<typeof createMatchFlowActions> & ReturnType<typeof createMatchScoreActions> & ReturnType<typeof createMatchRenderHelpers> & ReturnType<typeof createMatchRenderPlayer>) {
  const { changedInIds, changedOutIds, renderPlayer, rosterPlayers, matches } = ctx

  const renderTeamPlayers = (teamId: string | undefined, teamName: string) => {
    const teamPlayers = rosterPlayers.filter((player) => player.teamId === teamId);
    const fieldPlayers = teamPlayers.filter(
      (player) =>
        (!player.isSubstitute && !changedOutIds.has(player.id)) ||
        changedInIds.has(player.id),
    );
    const substitutes = teamPlayers.filter(
      (player) =>
        (player.isSubstitute && !changedInIds.has(player.id)) ||
        changedOutIds.has(player.id),
    );
    return (
      <div className="rounded-xl border border-white/10 bg-[#142332] p-4">
        <p className="font-heading text-sm font-bold uppercase tracking-wider">{teamName}</p>
        <p className="mt-3 text-xs uppercase text-slate-400">En cancha</p>
        <div className="mt-2 space-y-2">
          {fieldPlayers.map((player) => renderPlayer(player, false))}
          {!fieldPlayers.length && <p className="rounded-lg bg-[#0b1b29] px-3 py-2 text-sm text-slate-500">No hay jugadores registrados.</p>}
        </div>
        <p className="mt-3 text-xs uppercase text-slate-400">Suplentes</p>
        <div className="mt-2 space-y-2">
          {substitutes.map((player) => renderPlayer(player, true))}
          {!substitutes.length && <p className="rounded-lg bg-[#0b1b29] px-3 py-2 text-sm text-slate-500">No hay suplentes registrados.</p>}
        </div>
      </div>
    );
  };

  return {
    renderTeamPlayers,
  }
}
