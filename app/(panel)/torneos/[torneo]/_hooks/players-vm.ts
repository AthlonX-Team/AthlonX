import type { usePlayersState } from './use-players-state';
import type { createPlayersAddAction } from '../_actions/players/add-player';
import type { createPlayersRosterActions } from '../_actions/players/roster-actions';
import type { createPlayersRoster } from '../_actions/players/roster';

// Objeto con el estado y las acciones de la pestaña de jugadores.
export type PlayersVm = ReturnType<typeof usePlayersState> & ReturnType<typeof createPlayersAddAction> & ReturnType<typeof createPlayersRosterActions> & ReturnType<typeof createPlayersRoster>;
