'use client'

import type { useOrgteamsviewState } from './use-org-teams-view-state';
import type { createOrgteamsviewPart1 } from '../actions/org-teams-view/part-1';

// Objeto con estado, acciones y derivados de org-teams-view.
export type OrgteamsviewVm = ReturnType<typeof useOrgteamsviewState> & ReturnType<typeof createOrgteamsviewPart1>;
