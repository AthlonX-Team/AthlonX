import { supabase } from '../../supabase'
import { PersonaProfile, PrivacyField, TeamProfile, Visibility } from '../types';

export const empty = { data: null, error: null }
export function completenessOf(checks: boolean[]) {
  const done = checks.filter(Boolean).length
  return Math.round((done / checks.length) * 100)
}
export async function loadPersonaProfile(userId: string, email: string, emailVerified: boolean): Promise<PersonaProfile | null> {
  if (!supabase) return null
  const [profileRes, privacyRes, roleRes, contextRes, staffRes, membershipRes, memberRes, visibilityRes, createdTournamentsRes] = await Promise.all([
    supabase.from('profiles').select('first_name, last_name, full_name, phone, blood_type, birth_date, athlonx_code, allow_athlete_invitations, avatar_url').eq('id', userId).maybeSingle(),
    supabase.from('profile_privacy_settings').select('field_key, visibility').eq('user_id', userId),
    supabase.from('user_roles').select('role').eq('user_id', userId),
    supabase.from('user_contexts').select('role').eq('user_id', userId).eq('context_type', 'personal').eq('status', 'active'),
    supabase.from('team_user_memberships').select('staff_position_code').eq('user_id', userId).not('staff_position_code', 'is', null).limit(1),
    supabase.from('team_user_memberships').select('team_id, role, role_label, status').eq('user_id', userId),
    supabase.from('organization_members').select('organization_id, role, status').eq('user_id', userId),
    supabase.from('profile_tournament_visibility').select('tournament_id, is_visible').eq('user_id', userId),
    supabase.from('tournaments').select('id, name, season').eq('created_by', userId),
  ])
  const profile = profileRes.data
  if (!profile && profileRes.error) return null

  const privacy: Record<PrivacyField, Visibility> = { email: 'owner', phone: 'owner', age: 'owner' }
  for (const row of privacyRes.data ?? []) privacy[row.field_key as PrivacyField] = row.visibility as Visibility

  const teamIds = [...new Set((membershipRes.data ?? []).map((row) => row.team_id))]
  const orgIds = [...new Set((memberRes.data ?? []).map((row) => row.organization_id))]
  const [teamRes, orgRes, staffNameRes, tournamentRes] = await Promise.all([
    teamIds.length ? supabase.from('teams').select('id, name, athlonx_code, discipline_id, logo_url').in('id', teamIds) : Promise.resolve({ data: [] as Array<{ id: string; name: string; athlonx_code: string | null; discipline_id: string | null; logo_url: string | null }>, error: null }),
    orgIds.length ? supabase.from('organizations').select('id, name, athlonx_code, logo_url').in('id', orgIds) : Promise.resolve({ data: [] as Array<{ id: string; name: string; athlonx_code: string | null; logo_url: string | null }>, error: null }),
    staffRes.data?.[0]?.staff_position_code
      ? supabase.from('staff_positions').select('name').eq('code', staffRes.data[0].staff_position_code).maybeSingle()
      : Promise.resolve(empty),
    visibilityRes.data?.length
      ? supabase.from('tournaments').select('id, name, season').in('id', visibilityRes.data.map((row) => row.tournament_id))
      : Promise.resolve(empty),
  ])
  const disciplineRes = await supabase.from('disciplines').select('id, name')
  const disciplineNames = new Map((disciplineRes.data ?? []).map((item) => [item.id, item.name]))
  const teamNames = new Map((teamRes.data ?? []).map((team) => [team.id, team]))
  const orgNames = new Map((orgRes.data ?? []).map((org) => [org.id, org]))
  const visibleIds = new Set((visibilityRes.data ?? []).filter((row) => row.is_visible).map((row) => row.tournament_id))
  const tournamentById = new Map<string, { id: string; name: string; season: string | null }>()
  for (const item of [...(tournamentRes.data ?? []), ...(createdTournamentsRes.data ?? [])]) tournamentById.set(item.id, item)

  const roles = [...new Set([
    ...(roleRes.data ?? []).map((row) => row.role),
    ...(contextRes.data ?? []).map((row) => row.role),
  ])]

  return {
    userId,
    email,
    emailVerified,
    firstName: profile?.first_name ?? '',
    lastName: profile?.last_name ?? '',
    fullName: profile?.full_name ?? '',
    phone: profile?.phone ?? '',
    bloodType: profile?.blood_type ?? '',
    birthDate: profile?.birth_date ?? null,
    athlonxCode: profile?.athlonx_code ?? '',
    allowInvitations: profile?.allow_athlete_invitations ?? true,
    avatarUrl: profile?.avatar_url ?? null,
    privacy,
    roles,
    staffPositionName: staffNameRes.data?.name ?? null,
    teams: (membershipRes.data ?? []).map((row) => {
      const team = teamNames.get(row.team_id)
      return {
        id: row.team_id,
        name: team?.name ?? 'Equipo',
        athlonxCode: team?.athlonx_code ?? '',
        discipline: disciplineNames.get(team?.discipline_id ?? '') ?? 'Disciplina pendiente',
        role: row.role,
        roleLabel: row.role_label,
        status: row.status,
        shirtNumber: null,
        logoUrl: team?.logo_url ?? null,
      }
    }),
    organizations: (memberRes.data ?? []).map((row) => {
      const org = orgNames.get(row.organization_id)
      return { id: row.organization_id, name: org?.name ?? 'Organización', athlonxCode: org?.athlonx_code ?? '', role: row.role, status: row.status, logoUrl: org?.logo_url ?? null }
    }),
    tournaments: [...tournamentById.values()].map((item) => ({ id: item.id, name: item.name, season: item.season, visible: visibleIds.has(item.id) })),
  }
}
export async function loadTeamProfile(teamId: string, myRole: string): Promise<TeamProfile | null> {
  if (!supabase) return null
  const [teamRes, divisionRes, memberRes, disciplineRes] = await Promise.all([
    supabase.from('teams').select('id, name, handle, athlonx_code, city, country, description, discipline_id, organization_id, is_public, contact_email, contact_phone, website_url, logo_url').eq('id', teamId).maybeSingle(),
    supabase.from('team_division_catalog').select('id, name, athlonx_code, level, age_group, gender').eq('team_id', teamId).order('name'),
    supabase.from('team_user_memberships').select('role').eq('team_id', teamId).eq('status', 'active'),
    supabase.from('disciplines').select('id, name').eq('is_active', true),
  ])
  const membersRes = await supabase.rpc('get_team_members_for_manager', { p_team_id: teamId })
  const team = teamRes.data
  if (!team) return null
  const discipline = (disciplineRes.data ?? []).find((item) => item.id === team.discipline_id)
  let organizationName: string | null = null
  let organizationLogoUrl: string | null = null
  if (team.organization_id) {
    const { data: org } = await supabase.from('organizations').select('name, logo_url').eq('id', team.organization_id).maybeSingle()
    organizationName = org?.name ?? null
    organizationLogoUrl = org?.logo_url ?? null
  }
  // Fotos de los integrantes (la función de integrantes no las trae).
  const memberIds = membersRes.error ? [] : [...new Set(((membersRes.data ?? []) as Array<{ user_id: string }>).map((row) => row.user_id))]
  const { data: memberPhotos } = memberIds.length ? await supabase.from('profiles').select('id, avatar_url').in('id', memberIds) : { data: [] as Array<{ id: string; avatar_url: string | null }> }
  const photoById = new Map((memberPhotos ?? []).map((row) => [row.id, row.avatar_url]))
  const memberCounts: Record<string, number> = {}
  for (const row of memberRes.data ?? []) memberCounts[row.role] = (memberCounts[row.role] ?? 0) + 1

  return {
    id: team.id,
    name: team.name ?? '',
    handle: team.handle ?? '',
    athlonxCode: team.athlonx_code ?? '',
    city: team.city ?? '',
    country: team.country ?? 'Panamá',
    description: team.description ?? '',
    disciplineId: team.discipline_id ?? '',
    disciplineName: discipline?.name ?? 'Disciplina pendiente',
    organizationName,
    organizationLogoUrl,
    isPublic: team.is_public ?? true,
    contactEmail: team.contact_email ?? '',
    contactPhone: team.contact_phone ?? '',
    websiteUrl: team.website_url ?? '',
    logoUrl: team.logo_url ?? '',
    myRole,
    memberCounts,
    members: membersRes.error ? [] : ((membersRes.data ?? []) as Array<{ user_id: string; full_name: string | null; role: string; role_label: string | null; division_id: string | null; division_name: string | null }>).map((row) => ({
      userId: row.user_id,
      fullName: row.full_name ?? 'Integrante',
      role: row.role,
      roleLabel: row.role_label,
      divisionId: row.division_id,
      divisionName: row.division_name,
      avatarUrl: photoById.get(row.user_id) ?? null,
    })),
    divisions: (divisionRes.data ?? []).map((division) => ({
      id: division.id,
      name: division.name,
      athlonxCode: division.athlonx_code ?? '',
      level: division.level,
      ageGroup: division.age_group,
      gender: division.gender,
    })),
  }
}
