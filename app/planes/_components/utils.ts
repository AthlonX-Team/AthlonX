'use client'

import { AccountKind } from './types';

export const tabs: Array<{ id: AccountKind; label: string; hash: string }> = [
  { id: 'persona', label: 'Para ti', hash: 'personas' },
  { id: 'equipo', label: 'Para tu equipo', hash: 'equipos' },
  { id: 'organizacion', label: 'Para tu organización', hash: 'organizaciones' },
]

// Catálogo público: lo administra el panel. Solo se muestran los planes activos, por tipo de cuenta.
