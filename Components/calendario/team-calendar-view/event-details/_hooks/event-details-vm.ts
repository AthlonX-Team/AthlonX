'use client'

import type { useEventdetailsState } from './use-event-details-state';
import type { createEventdetailsPart1 } from '../actions/event-details/part-1';

// Objeto con estado, acciones y derivados de event-details.
export type EventdetailsVm = ReturnType<typeof useEventdetailsState> & ReturnType<typeof createEventdetailsPart1>;
