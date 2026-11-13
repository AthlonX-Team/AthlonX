import type { useTeamdivisionsettingsState } from './use-team-division-settings-state';
import type { createTeamdivisionsettingsPart1 } from '../actions/part-1';
import type { createTeamdivisionsettingsPart2 } from '../actions/part-2';

// Objeto con estado, acciones y derivados de team-division-settings.
export type TeamdivisionsettingsVm = ReturnType<typeof useTeamdivisionsettingsState> & ReturnType<typeof createTeamdivisionsettingsPart1> & ReturnType<typeof createTeamdivisionsettingsPart2>;
