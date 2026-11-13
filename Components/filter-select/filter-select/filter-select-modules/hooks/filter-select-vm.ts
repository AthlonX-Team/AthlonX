import type { useFilterselectState } from './use-filter-select-state';
import type { createFilterselectPart1 } from '../actions/part-1';

// Objeto con estado, acciones y derivados de filter-select.
export type FilterselectVm = ReturnType<typeof useFilterselectState> & ReturnType<typeof createFilterselectPart1>;
