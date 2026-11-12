export type AccountRole = 'atleta' | 'entrenador' | 'staff' | 'directivo'
export type AccountContext = {
  id: string
  contextType: 'personal' | 'team' | 'organization'
  teamId: string | null
  organizationId: string | null
  name: string
  discipline: string | null
  organizationType: string | null
  role: AccountRole
  roleLabel: string | null
  // Foto (vista personal), escudo (equipo) o logotipo (organización).
  imageUrl?: string | null
}
