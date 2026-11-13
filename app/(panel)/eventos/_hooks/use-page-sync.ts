'use client'

import { useEffect } from 'react'
import { loadAccountContexts } from '../../../../lib/account-contexts/utils'
import { AccountContext } from '../../../../lib/account-contexts/types'
import { supabase } from '../../../../lib/supabase'
import { PAGE_SIZE } from './use-page-state'
import type { PageVm } from './page-vm'

// Efectos de page: sincronizan con el estado y con los datos.
export function usePageSync(vm: PageVm) {
  const { query, status, discipline, currentUserId, organizationId, setOrganizationId, setSourceTeamId, setActiveContext, setCreating, setVisibleCount, loadEvents } = vm
  // "+ Crear torneo" de Equipos · Torneos llega con ?crear=1 y abre el formulario.
  useEffect(() => {
    const url = new URL(window.location.href)
    if (url.searchParams.get('crear') !== '1') return
    setCreating(true)
    url.searchParams.delete('crear')
    window.history.replaceState(null, '', url.toString())
  }, [])

  useEffect(() => {
    async function loadContext() {
      if (!supabase) return
      const { data } = await supabase.auth.getUser()
      if (!data.user) return
      const userAccountType = data.user.user_metadata?.account_type || ''
      const contexts = await loadAccountContexts(data.user.id)
      const storedId = window.localStorage.getItem('athlonx-active-context-id')
      let selected = contexts.find((context) => context.id === storedId) || contexts[0] || null
      const invalidSelectedContext = !selected || (userAccountType === 'organizacion' && selected.contextType !== 'organization') || (userAccountType === 'equipo' && selected.contextType !== 'team')
      if (invalidSelectedContext) {
        if (userAccountType === 'organizacion') {
          const [{ data: ownedOrganizations }, { data: memberships }] = await Promise.all([
            supabase.from('organizations').select('id, name').eq('created_by', data.user.id).order('created_at', { ascending: false }),
            supabase
              .from('organization_members')
              .select('organization_id')
              .eq('user_id', data.user.id)
              .in('role', ['owner', 'directivo'])
              .eq('status', 'active')
              .order('created_at', { ascending: false }),
          ])
          const organizationIds = Array.from(new Set([...(ownedOrganizations ?? []).map((organization) => organization.id), ...(memberships ?? []).map((membership) => membership.organization_id)]))
          const organization =
            ownedOrganizations?.[0] ?? (organizationIds.length ? (await supabase.from('organizations').select('id, name').in('id', organizationIds).limit(1).maybeSingle()).data : null)
          if (organization)
            selected = {
              id: organization.id,
              contextType: 'organization',
              teamId: null,
              organizationId: organization.id,
              name: organization.name,
              discipline: null,
              organizationType: null,
              role: 'directivo',
              roleLabel: 'Directivo',
            }
        } else if (userAccountType === 'equipo') {
          const { data: team } = await supabase
            .from('teams')
            .select('id, name, discipline_id')
            .eq('created_by', data.user.id)
            .eq('is_official', true)
            .order('created_at', { ascending: false })
            .limit(1)
            .maybeSingle()
          if (team)
            selected = { id: team.id, contextType: 'team', teamId: team.id, organizationId: null, name: team.name, discipline: null, organizationType: null, role: 'directivo', roleLabel: 'Directivo' }
        }
      }
      setActiveContext(selected)
      setOrganizationId(selected?.contextType === 'organization' ? selected.organizationId || '' : '')
      setSourceTeamId(selected?.contextType === 'team' ? selected.teamId || '' : '')
      await loadEvents(data.user.id, selected)
    }
    void loadContext()
  }, [])

  useEffect(() => {
    const syncContext = (event: Event) => {
      const context = (event as CustomEvent<AccountContext>).detail
      setActiveContext(context)
      setOrganizationId(context?.contextType === 'organization' ? context.organizationId || '' : '')
      setSourceTeamId(context?.contextType === 'team' ? context.teamId || '' : '')
      void loadEvents(currentUserId, context)
    }
    window.addEventListener('athlonx-context-change', syncContext)
    return () => window.removeEventListener('athlonx-context-change', syncContext)
  }, [])

  useEffect(() => {
    setVisibleCount(PAGE_SIZE)
  }, [discipline, query, status])
}
