import type { useTeamprofileviewState } from './use-team-profile-view-state';
import type { createTeamprofileviewPart1 } from '../actions/team-profile-view/part-1';
import type { createTeamprofileviewPart2 } from '../actions/team-profile-view/part-2';

// Objeto con estado, acciones y derivados de team-profile-view.
export type TeamprofileviewVm = ReturnType<typeof useTeamprofileviewState> & ReturnType<typeof createTeamprofileviewPart1> & ReturnType<typeof createTeamprofileviewPart2>;
