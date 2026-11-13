'use client'

import { AccountContext } from '../../lib/account-contexts/types'
import { supabase } from '../../lib/supabase'
import { AccountIdentity } from '../account-menu'

export const titles: Record<string, string> = {
  dashboard: 'Dashboard',
  busqueda: 'Búsqueda',
  atleta: 'Vista del atleta',
  'perfil-publico': 'Perfil público',
  'mi-perfil': 'Mi perfil',
  equipo: 'Mi equipo',
  entrenador: 'Panel del entrenador',
  staff: 'Panel del staff',
  organizaciones: 'Organizaciones',
  equipos: 'Equipos',
  torneos: 'Torneos',
  partidos: 'Partidos',
  estadisticas: 'Estadísticas',
  actualizaciones: 'Actualizaciones',
  notificaciones: 'Notificaciones',
  calendario: 'Calendario',
}
export async function loadIdentity(
  accountType: string | undefined,
  context: AccountContext | undefined,
  person: { userId: string; email: string; name: string; code: string; imageUrl?: string | null }
): Promise<AccountIdentity> {
  const base: AccountIdentity = { name: person.name, kind: 'Persona', code: person.code, email: person.email, round: true, publicHref: `/perfil/${person.userId}`, imageUrl: person.imageUrl ?? null }
  if (!supabase) return base
  if (accountType === 'equipo') {
    const teamId = context?.teamId ?? window.localStorage.getItem('athlonx-active-team-id')
    if (!teamId) return { ...base, kind: 'Equipo', round: false, publicHref: null, imageUrl: null }
    const { data: team } = await supabase.from('teams').select('id, name, athlonx_code, logo_url').eq('id', teamId).maybeSingle()
    return {
      ...base,
      name: team?.name || context?.name || base.name,
      kind: 'Equipo',
      code: team?.athlonx_code ?? '',
      round: false,
      publicHref: team ? `/equipos/${team.id}` : null,
      imageUrl: team?.logo_url ?? null,
    }
  }
  if (accountType === 'organizacion') {
    let organizationId = context?.organizationId ?? null
    if (!organizationId) {
      const { data: owned } = await supabase.from('organizations').select('id').eq('created_by', person.userId).order('created_at', { ascending: false }).limit(1)
      organizationId = owned?.[0]?.id ?? null
    }
    if (!organizationId) {
      const { data: memberships } = await supabase
        .from('organization_members')
        .select('organization_id')
        .eq('user_id', person.userId)
        .in('role', ['owner', 'directivo'])
        .eq('status', 'active')
        .limit(1)
      organizationId = memberships?.[0]?.organization_id ?? null
    }
    if (!organizationId) return { ...base, kind: 'Organización', round: false, publicHref: null, imageUrl: null }
    const { data: organization } = await supabase.from('organizations').select('id, name, athlonx_code, logo_url').eq('id', organizationId).maybeSingle()
    return {
      ...base,
      name: organization?.name || context?.name || base.name,
      kind: 'Organización',
      code: organization?.athlonx_code ?? '',
      round: false,
      publicHref: organization ? `/organizaciones/${organization.id}` : null,
      imageUrl: organization?.logo_url ?? null,
    }
  }
  return base
}
