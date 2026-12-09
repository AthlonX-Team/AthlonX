export type Theme = 'oscuro' | 'claro'
export type PrivacyField = 'email' | 'phone' | 'age'
export type Visibility = 'owner' | 'public'
export type PersonaProfile = {
  userId: string
  email: string
  emailVerified: boolean
  firstName: string
  lastName: string
  fullName: string
  phone: string
  address: string
  addressCity: string
  addressProvince: string
  addressCountry: string
  bloodType: string
  birthDate: string | null
  // Sexo para la rúbrica de los tests (masculino o femenino); se copia a la ficha del jugador.
  gender: string | null
  athlonxCode: string
  allowInvitations: boolean
  avatarUrl: string | null
  privacy: Record<PrivacyField, Visibility>
  roles: string[]
  staffPositionName: string | null
  teams: Array<{ id: string; name: string; athlonxCode: string; discipline: string; role: string; roleLabel: string | null; status: string; shirtNumber: number | null; logoUrl?: string | null }>
  organizations: Array<{ id: string; name: string; athlonxCode: string; role: string; status: string; logoUrl?: string | null }>
  tournaments: Array<{ id: string; name: string; season: string | null; visible: boolean }>
}
export type TeamDivision = { id: string; name: string; athlonxCode: string; level: string | null; ageGroup: string | null; gender: string | null }
export type TeamMember = {
  userId: string
  fullName: string
  role: string
  roleLabel: string | null
  divisionId: string | null
  divisionName: string | null
  avatarUrl?: string | null
}
export type TeamProfile = {
  id: string
  name: string
  handle: string
  athlonxCode: string
  city: string
  country: string
  description: string
  disciplineId: string
  disciplineName: string
  organizationName: string | null
  organizationLogoUrl?: string | null
  isPublic: boolean
  contactEmail: string
  contactPhone: string
  websiteUrl: string
  logoUrl: string
  myRole: string
  memberCounts: Record<string, number>
  divisions: TeamDivision[]
  members: TeamMember[]
}
export type OrganizationProfile = {
  id: string
  name: string
  handle: string
  athlonxCode: string
  type: string
  country: string
  city: string
  description: string
  contactEmail: string
  contactPhone: string
  websiteUrl: string
  isPublic: boolean
  disciplineIds: string[]
  disciplineNames: string[]
  modalityIds: string[]
  socialLinks: Record<string, string>
  logoUrl: string
  teams: Array<{ id: string; name: string; athlonxCode: string; logoUrl?: string | null }>
  directivos: Array<{ userId: string; fullName: string; role: string; avatarUrl?: string | null }>
  tournaments: Array<{ id: string; name: string; season: string | null }>
  canEdit: boolean
}
export type Discipline = { id: string; name: string }
export type AccountMeta = {
  email: string
  createdAt: string | null
  lastSignInAt: string | null
  deletionScheduledAt: string | null
}

// Datos de la cuenta: correo y fechas desde Supabase Auth, eliminación programada desde profiles.
export type Country = { name: string; code: string; dialCode: string; flagCode: string }
