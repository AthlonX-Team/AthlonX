'use client'

import type { usePageState } from './use-page-state';
import type { createPagePart1 } from '../actions/page/part-1';

// Objeto con estado, acciones y derivados de page.
export type PageVm = ReturnType<typeof usePageState> & ReturnType<typeof createPagePart1>;
