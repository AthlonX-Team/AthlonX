import { supabase } from '../../supabase'
import { TeamProfile } from '../types'

export async function loadTeamProfile(teamId: string, myRole: string): Promise<TeamProfile | null> {
  if (!supabase) return null
  const [teamRes, divisionRes, memberRes, disciplineRes] = await Promise.all([
    supabase
      .from('teams')
      .select('id, name, handle, athlonx_code, city, country, description, discipline_id, organization_id, is_public, contact_email, contact_phone, website_url, logo_url')
      .eq('id', teamId)
      .maybeSingle(),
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
    members: membersRes.error
      ? []
      : ((membersRes.data ?? []) as Array<{ user_id: string; full_name: string | null; role: string; role_label: string | null; division_id: string | null; division_name: string | null }>).map(
          (row) => ({
            userId: row.user_id,
            fullName: row.full_name ?? 'Integrante',
            role: row.role,
            roleLabel: row.role_label,
            divisionId: row.division_id,
            divisionName: row.division_name,
            avatarUrl: photoById.get(row.user_id) ?? null,
          })
        ),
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
