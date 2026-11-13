import type { useQuicktournamentteamssectionState } from './use-quick-tournament-teams-section-state';
import type { createQuicktournamentteamssectionPart1 } from '../actions/quick-tournament-teams-section/part-1';

// Objeto con estado, acciones y derivados de quick-tournament-teams-section.
export type QuicktournamentteamssectionVm = ReturnType<typeof useQuicktournamentteamssectionState> & ReturnType<typeof createQuicktournamentteamssectionPart1>;
