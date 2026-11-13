'use client'

import type { OrganizationProfile, PersonaProfile, TeamProfile } from '../../../../lib/mi-perfil/types';

export type Loaded =
  | { kind: 'persona'; profile: PersonaProfile }
  | { kind: 'equipo'; team: TeamProfile }
  | { kind: 'organizacion'; organization: OrganizationProfile }
