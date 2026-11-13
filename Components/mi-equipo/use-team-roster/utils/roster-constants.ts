import { MemberRole } from '../types';

export const DIVISION_OPTIONS = ['Primera división', 'Segunda división', 'Femenina']
export const roleNames: Record<MemberRole, string> = {
  owner: 'Propietario',
  atleta: 'Jugador',
  entrenador: 'Entrenador',
  staff: 'Staff',
  directivo: 'Directivo',
}
