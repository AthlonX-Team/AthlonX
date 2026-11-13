'use client'

import { personaSections } from '../../../../Components/mi-perfil/persona-profile-view/utils';
import { organizationSections } from '../../../../Components/mi-perfil/organization-profile-view/utils';
import { teamSections } from '../../../../Components/mi-perfil/team-profile-view/utils';
import { Loaded } from './types';

export function initialSection(kind: Loaded['kind']) {
  const fallback = kind === 'persona' ? personaSections : kind === 'equipo' ? teamSections : organizationSections
  if (typeof window === 'undefined') return fallback[0].id
  const requested = new URLSearchParams(window.location.search).get('seccion')
  return fallback.some((item) => item.id === requested) ? requested! : fallback[0].id
}
