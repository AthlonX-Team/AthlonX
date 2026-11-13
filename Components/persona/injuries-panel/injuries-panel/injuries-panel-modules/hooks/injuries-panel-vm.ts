import type { useInjuriespanelState } from './use-injuries-panel-state';
import type { createInjuriespanelPart1 } from '../actions/part-1';

// Objeto con estado, acciones y derivados de injuries-panel.
export type InjuriespanelVm = ReturnType<typeof useInjuriespanelState> & ReturnType<typeof createInjuriespanelPart1>;
