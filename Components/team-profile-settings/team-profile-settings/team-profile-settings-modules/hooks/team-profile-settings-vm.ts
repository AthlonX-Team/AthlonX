import type { useTeamprofilesettingsState } from './use-team-profile-settings-state';
import type { createTeamprofilesettingsPart1 } from '../actions/part-1';

// Objeto con estado, acciones y derivados de team-profile-settings.
export type TeamprofilesettingsVm = ReturnType<typeof useTeamprofilesettingsState> & ReturnType<typeof createTeamprofilesettingsPart1>;
