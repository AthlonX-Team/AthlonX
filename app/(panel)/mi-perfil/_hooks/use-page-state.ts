'use client'

import { useCallback, useState } from 'react';
import { loadManagedTeams } from '../../../../lib/team-access';
import { loadDisciplines, loadOrganizationProfile, loadPreferences } from '../../../../lib/mi-perfil/utils-2';
import { loadPersonaProfile, loadTeamProfile } from '../../../../lib/mi-perfil/utils/utils';
import type { Discipline, Theme } from '../../../../lib/mi-perfil/types';
import { supabase } from '../../../../lib/supabase';
import { applyTheme } from '../../../../lib/theme';
import { Loaded } from '../_components/types';

// Estado y valores derivados de page.
export function usePageState() {
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [disciplines, setDisciplines] = useState<Discipline[]>([])
  const [theme, setTheme] = useState<Theme>('oscuro')
  const [noticesEnabled, setNoticesEnabled] = useState(true)
  const [section, setSection] = useState('identidad')
  const [loading, setLoading] = useState(true)
  const [missing, setMissing] = useState('')
  const load = useCallback(async () => {
      if (!supabase) {
        setMissing('Supabase no está configurado.')
        setLoading(false)
        return
      }
      const { data } = await supabase.auth.getUser()
      if (!data.user) {
        setMissing('Inicia sesión para ver tu perfil.')
        setLoading(false)
        return
      }
      const userId = data.user.id
      const accountType = data.user.user_metadata?.account_type ?? 'persona'
      const preferences = await loadPreferences(userId)
      setTheme(preferences.theme)
      setNoticesEnabled(preferences.noticesEnabled)
      applyTheme(preferences.theme === 'claro' ? 'light' : 'dark')
      setDisciplines(await loadDisciplines())
  
      if (accountType === 'equipo') {
        const managed = await loadManagedTeams(userId)
        const storedId = window.localStorage.getItem('athlonx-active-team-id')
        const selected = managed.find((team) => team.id === storedId) ?? managed[0]
        if (!selected) {
          setMissing('Todavía no administras ningún equipo.')
          setLoading(false)
          return
        }
        const team = await loadTeamProfile(selected.id, selected.role)
        if (!team) setMissing('No se pudo cargar el equipo.')
        else setLoaded({ kind: 'equipo', team })
      } else if (accountType === 'organizacion') {
        await supabase.rpc('ensure_my_organization')
        const [{ data: owned }, { data: memberships }] = await Promise.all([
          supabase.from('organizations').select('id').eq('created_by', userId).order('created_at', { ascending: false }).limit(1),
          supabase.from('organization_members').select('organization_id').eq('user_id', userId).in('role', ['owner', 'directivo']).eq('status', 'active').limit(1),
        ])
        const organizationId = owned?.[0]?.id ?? memberships?.[0]?.organization_id
        const organization = organizationId ? await loadOrganizationProfile(organizationId) : null
        if (!organization) setMissing('No se pudo cargar la organización.')
        else setLoaded({ kind: 'organizacion', organization })
      } else {
        const profile = await loadPersonaProfile(userId, data.user.email ?? '', data.user.email_confirmed_at != null)
        if (!profile) setMissing('No se pudo cargar tu perfil.')
        else setLoaded({ kind: 'persona', profile })
      }
      setLoading(false)
    }, [])
  return {
    loaded, setLoaded, disciplines, setDisciplines, theme, setTheme, noticesEnabled, setNoticesEnabled, section, setSection, loading, setLoading, missing, setMissing, load,
  }
}
