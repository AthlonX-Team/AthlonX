import type { useConnectionssectionState } from './use-connections-section-state';
import type { createConnectionssectionPart1 } from '../actions/part-1';

// Objeto con estado, acciones y derivados de connections-section.
export type ConnectionssectionVm = ReturnType<typeof useConnectionssectionState> & ReturnType<typeof createConnectionssectionPart1>;
