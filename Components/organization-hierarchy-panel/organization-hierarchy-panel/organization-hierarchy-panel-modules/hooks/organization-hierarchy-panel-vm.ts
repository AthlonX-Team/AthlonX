import type { useOrganizationhierarchypanelState } from './use-organization-hierarchy-panel-state';
import type { createOrganizationhierarchypanelPart1 } from '../actions/part-1';

// Objeto con estado, acciones y derivados de organization-hierarchy-panel.
export type OrganizationhierarchypanelVm = ReturnType<typeof useOrganizationhierarchypanelState> & ReturnType<typeof createOrganizationhierarchypanelPart1>;
