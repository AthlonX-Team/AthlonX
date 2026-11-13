import { supabase } from '../supabase'
import { AccountMeta, Country, Discipline, OrganizationProfile, Theme } from './types'
import { empty } from './utils/utils'

export async function loadOrganizationProfile(organizationId: string): Promise<OrganizationProfile | null> {
  if (!supabase) return null
  const [orgRes, discLinks, disciplineRes, teamRes, memberRes, tournamentRes, managerRes] = await Promise.all([
    supabase
      .from('organizations')
      .select('id, name, handle, athlonx_code, type, country, city, description, contact_email, institutional_email, contact_phone, phone, website_url, is_public, social_links, logo_url')
      .eq('id', organizationId)
      .maybeSingle(),
    supabase.from('organization_disciplines').select('discipline_id').eq('organization_id', organizationId),
    supabase.from('disciplines').select('id, name').eq('is_active', true),
    supabase.from('teams').select('id, name, athlonx_code, logo_url').eq('organization_id', organizationId).eq('is_official', true).order('name'),
    supabase.from('organization_members').select('user_id, role').eq('organization_id', organizationId).in('role', ['owner', 'directivo']).eq('status', 'active'),
    supabase.from('tournaments').select('id, name, season').eq('organization_id', organizationId).order('created_at', { ascending: false }).limit(20),
    supabase.rpc('is_organization_manager', { target_organization_id: organizationId }),
  ])
  const org = orgRes.data
  if (!org) return null
  const { data: modalityRows } = await supabase.from('organization_modalities').select('modality_id').eq('organization_id', organizationId)
  const disciplineIds = (discLinks.data ?? []).map((item) => item.discipline_id)
  const names = new Map((disciplineRes.data ?? []).map((item) => [item.id, item.name]))
  const userIds = (memberRes.data ?? []).map((item) => item.user_id)
  const { data: people } = userIds.length
    ? await supabase.from('profiles').select('id, full_name, avatar_url').in('id', userIds)
    : { data: [] as Array<{ id: string; full_name: string; avatar_url: string | null }> }
  const peopleById = new Map<string, string>((people ?? []).map((person) => [person.id, person.full_name]))
  const photoByPerson = new Map<string, string | null>((people ?? []).map((person) => [person.id, person.avatar_url ?? null]))

  return {
    id: org.id,
    name: org.name ?? '',
    handle: org.handle ?? '',
    athlonxCode: org.athlonx_code ?? '',
    type: org.type ?? '',
    country: org.country ?? 'Panamá',
    city: org.city ?? '',
    description: org.description ?? '',
    contactEmail: org.contact_email ?? org.institutional_email ?? '',
    contactPhone: org.contact_phone ?? org.phone ?? '',
    websiteUrl: org.website_url ?? '',
    isPublic: org.is_public ?? true,
    disciplineIds,
    modalityIds: (modalityRows ?? []).map((item) => item.modality_id),
    logoUrl: org.logo_url ?? '',
    socialLinks: (org.social_links ?? {}) as Record<string, string>,
    disciplineNames: disciplineIds.map((id) => names.get(id)).filter((name): name is string => Boolean(name)),
    teams: (teamRes.data ?? []).map((team) => ({ id: team.id, name: team.name, athlonxCode: team.athlonx_code ?? '', logoUrl: (team as { logo_url?: string | null }).logo_url ?? null })),
    directivos: (memberRes.data ?? []).map((item) => ({
      userId: item.user_id,
      fullName: peopleById.get(item.user_id) ?? 'Directivo',
      role: item.role,
      avatarUrl: photoByPerson.get(item.user_id) ?? null,
    })),
    tournaments: (tournamentRes.data ?? []).map((item) => ({ id: item.id, name: item.name, season: item.season })),
    canEdit: managerRes.data === true,
  }
}
export async function loadDisciplines(): Promise<Discipline[]> {
  if (!supabase) return []
  const { data } = await supabase.from('disciplines').select('id, name').eq('is_active', true).order('name')
  return data ?? []
}
export async function loadPreferences(userId: string): Promise<{ theme: Theme; noticesEnabled: boolean }> {
  if (!supabase) return { theme: 'oscuro', noticesEnabled: true }
  const { data } = await supabase.from('account_preferences').select('theme, notices_enabled').eq('user_id', userId).maybeSingle()
  return { theme: data?.theme === 'claro' ? 'claro' : 'oscuro', noticesEnabled: data?.notices_enabled ?? true }
}
export async function loadAccountMeta(): Promise<AccountMeta> {
  const empty: AccountMeta = { email: '', createdAt: null, lastSignInAt: null, deletionScheduledAt: null }
  if (!supabase) return empty
  const { data } = await supabase.auth.getUser()
  const user = data.user
  if (!user) return empty
  const { data: profile } = await supabase.from('profiles').select('deletion_scheduled_at').eq('id', user.id).maybeSingle()
  return {
    email: user.email ?? '',
    createdAt: user.created_at ?? null,
    lastSignInAt: user.last_sign_in_at ?? null,
    deletionScheduledAt: profile?.deletion_scheduled_at ?? null,
  }
}
export function formatLongDate(iso: string | null) {
  if (!iso) return 'Pendiente'
  return new Date(iso).toLocaleDateString('es-PA', { day: 'numeric', month: 'long', year: 'numeric' })
}
export function formatLastAccess(iso: string | null) {
  if (!iso) return 'Pendiente'
  const date = new Date(iso)
  const time = date.toLocaleTimeString('es-PA', { hour: 'numeric', minute: '2-digit' })
  if (date.toDateString() === new Date().toDateString()) return `Hoy · ${time}`
  return `${formatLongDate(iso)} · ${time}`
}

// Usuario público estilo Instagram: minúsculas, números, puntos y guiones bajos (3 a 30 caracteres).
export const handlePattern = /^[a-z0-9._]{3,30}$/
export function normalizeHandle(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9._]/g, '')
}
export const fallbackCountries: Country[] = [{ name: 'Panamá', code: 'PA', dialCode: '507', flagCode: 'PA' }]

// Catálogo de países desde Supabase (solo Panamá en AthlonX).
export async function loadCountries(): Promise<Country[]> {
  if (!supabase) return fallbackCountries
  const { data, error } = await supabase.from('athlonx_countries').select('name, code, dial_code, flag_code').eq('active', true).order('name')
  if (error || !data?.length) return fallbackCountries
  return data.map((row) => ({ name: row.name, code: row.code, dialCode: row.dial_code, flagCode: row.flag_code }))
}

// Validación de teléfonos de cualquier país (lib/phone.ts).
