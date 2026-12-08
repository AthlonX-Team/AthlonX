import { supabase } from '../../supabase'
import { PersonaProfile, PrivacyField, Visibility } from '../types'

export const empty = { data: null, error: null }
export async function loadPersonaProfile(userId: string, email: string, emailVerified: boolean): Promise<PersonaProfile | null> {
  if (!supabase) return null
  const [profileRes, privacyRes, roleRes, contextRes, staffRes, membershipRes, memberRes, visibilityRes, createdTournamentsRes] = await Promise.all([
    supabase.from('profiles').select('first_name, last_name, full_name, phone, address, address_city, address_province, address_country, blood_type, birth_date, gender, athlonx_code, allow_athlete_invitations, avatar_url').eq('id', userId).maybeSingle(),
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
    teamIds.length
      ? supabase.from('teams').select('id, name, athlonx_code, discipline_id, logo_url').in('id', teamIds)
      : Promise.resolve({ data: [] as Array<{ id: string; name: string; athlonx_code: string | null; discipline_id: string | null; logo_url: string | null }>, error: null }),
    orgIds.length
      ? supabase.from('organizations').select('id, name, athlonx_code, logo_url').in('id', orgIds)
      : Promise.resolve({ data: [] as Array<{ id: string; name: string; athlonx_code: string | null; logo_url: string | null }>, error: null }),
    staffRes.data?.[0]?.staff_position_code ? supabase.from('staff_positions').select('name').eq('code', staffRes.data[0].staff_position_code).maybeSingle() : Promise.resolve(empty),
    visibilityRes.data?.length
      ? supabase
          .from('tournaments')
          .select('id, name, season')
          .in(
            'id',
            visibilityRes.data.map((row) => row.tournament_id)
          )
      : Promise.resolve(empty),
  ])
  const disciplineRes = await supabase.from('disciplines').select('id, name')
  const disciplineNames = new Map((disciplineRes.data ?? []).map((item) => [item.id, item.name]))
  const teamNames = new Map((teamRes.data ?? []).map((team) => [team.id, team]))
  const orgNames = new Map((orgRes.data ?? []).map((org) => [org.id, org]))
  const visibleIds = new Set((visibilityRes.data ?? []).filter((row) => row.is_visible).map((row) => row.tournament_id))
  const tournamentById = new Map<string, { id: string; name: string; season: string | null }>()
  for (const item of [...(tournamentRes.data ?? []), ...(createdTournamentsRes.data ?? [])]) tournamentById.set(item.id, item)

  const roles = [...new Set([...(roleRes.data ?? []).map((row) => row.role), ...(contextRes.data ?? []).map((row) => row.role)])]

  return {
    userId,
    email,
    emailVerified,
    firstName: profile?.first_name ?? '',
    lastName: profile?.last_name ?? '',
    fullName: profile?.full_name ?? '',
    phone: profile?.phone ?? '',
    address: profile?.address ?? '',
    addressCity: profile?.address_city ?? '',
    addressProvince: profile?.address_province ?? '',
    addressCountry: profile?.address_country ?? '',
    bloodType: profile?.blood_type ?? '',
    birthDate: profile?.birth_date ?? null,
    gender: profile?.gender ?? null,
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
export { loadTeamProfile } from './load-team-profile'
