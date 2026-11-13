'use client'

import type { useOrgtournamentsviewState } from './use-org-tournaments-view-state';
import type { createOrgtournamentsviewPart1 } from '../actions/org-tournaments-view/part-1';

// Objeto con estado, acciones y derivados de org-tournaments-view.
export type OrgtournamentsviewVm = ReturnType<typeof useOrgtournamentsviewState> & ReturnType<typeof createOrgtournamentsviewPart1>;
