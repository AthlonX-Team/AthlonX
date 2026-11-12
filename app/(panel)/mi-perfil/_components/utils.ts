'use client'

import { personaSections } from '../../../../Components/mi-perfil/persona-profile-view';
import { organizationSections } from '../../../../Components/mi-perfil/organization-profile-view';
import { teamSections } from '../../../../Components/mi-perfil/team-profile-view';
import { Loaded } from './types';

export function initialSection(kind: Loaded['kind']) {
  const fallback = kind === 'persona' ? personaSections : kind === 'equipo' ? teamSections : organizationSections
  if (typeof window === 'undefined') return fallback[0].id
  const requested = new URLSearchParams(window.location.search).get('seccion')
  return fallback.some((item) => item.id === requested) ? requested! : fallback[0].id
}
