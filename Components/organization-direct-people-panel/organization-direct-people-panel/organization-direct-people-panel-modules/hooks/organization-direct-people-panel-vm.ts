import type { useOrganizationdirectpeoplepanelState } from './use-organization-direct-people-panel-state';
import type { createOrganizationdirectpeoplepanelPart1 } from '../actions/part-1';

// Objeto con estado, acciones y derivados de organization-direct-people-panel.
export type OrganizationdirectpeoplepanelVm = ReturnType<typeof useOrganizationdirectpeoplepanelState> & ReturnType<typeof createOrganizationdirectpeoplepanelPart1>;
