import type { useOrganizationprofileviewState } from './use-organization-profile-view-state';
import type { createOrganizationprofileviewPart1 } from '../actions/organization-profile-view/part-1';
import type { createOrganizationprofileviewPart2 } from '../actions/organization-profile-view/part-2';

// Objeto con estado, acciones y derivados de organization-profile-view.
export type OrganizationprofileviewVm = ReturnType<typeof useOrganizationprofileviewState> & ReturnType<typeof createOrganizationprofileviewPart1> & ReturnType<typeof createOrganizationprofileviewPart2>;
