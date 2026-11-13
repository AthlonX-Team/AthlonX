'use client'

import type { useFilterselectState } from './use-filter-select-state';
import type { createFilterselectPart1 } from '../actions/filter-select/part-1';

// Objeto con estado, acciones y derivados de filter-select.
export type FilterselectVm = ReturnType<typeof useFilterselectState> & ReturnType<typeof createFilterselectPart1>;
