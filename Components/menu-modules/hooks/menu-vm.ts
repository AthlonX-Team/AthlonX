import type { useMenuState } from './use-menu-state';
import type { createMenuPart1 } from '../actions/part-1';

// Objeto con estado, acciones y derivados de menu.
export type MenuVm = ReturnType<typeof useMenuState> & ReturnType<typeof createMenuPart1>;
