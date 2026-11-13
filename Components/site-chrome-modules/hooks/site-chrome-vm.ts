import type { useSitechromeState } from './use-site-chrome-state';
import type { createSitechromePart1 } from '../actions/part-1';

// Objeto con estado, acciones y derivados de site-chrome.
export type SitechromeVm = ReturnType<typeof useSitechromeState> & ReturnType<typeof createSitechromePart1>;
