import type { usePersonaprofileviewState } from './use-persona-profile-view-state';
import type { createPersonaprofileviewPart1 } from '../actions/persona-profile-view/part-1';
import type { createPersonaprofileviewPart2 } from '../actions/persona-profile-view/part-2';

// Objeto con estado, acciones y derivados de persona-profile-view.
export type PersonaprofileviewVm = ReturnType<typeof usePersonaprofileviewState> & ReturnType<typeof createPersonaprofileviewPart1> & ReturnType<typeof createPersonaprofileviewPart2>;
