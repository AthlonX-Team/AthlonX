'use client'

import { MemberRole } from './types';

export const DIVISION_OPTIONS = [
  { value: 'Primera división' },
  { value: 'Segunda división' },
  { value: 'Femenina' },
]
export const roleNames: Record<MemberRole, string> = {
  owner: 'Propietario',
  atleta: 'Jugador',
  entrenador: 'Entrenador',
  staff: 'Staff',
  directivo: 'Directivo',
}
