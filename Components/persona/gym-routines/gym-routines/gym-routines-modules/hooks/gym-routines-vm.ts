import type { useGymroutinesState } from './use-gym-routines-state';
import type { createGymroutinesPart1 } from '../actions/part-1';

// Objeto con estado, acciones y derivados de gym-routines.
export type GymroutinesVm = ReturnType<typeof useGymroutinesState> & ReturnType<typeof createGymroutinesPart1>;
