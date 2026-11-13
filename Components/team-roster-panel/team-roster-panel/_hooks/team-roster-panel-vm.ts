'use client'

import type { useTeamrosterpanelState } from './use-team-roster-panel-state';
import type { createTeamrosterpanelPart1 } from '../actions/team-roster-panel/part-1';

// Objeto con estado, acciones y derivados de team-roster-panel.
export type TeamrosterpanelVm = ReturnType<typeof useTeamrosterpanelState> & ReturnType<typeof createTeamrosterpanelPart1>;
