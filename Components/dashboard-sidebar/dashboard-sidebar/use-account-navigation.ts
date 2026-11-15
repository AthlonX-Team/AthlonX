'use client'

import { useEffect, useState } from 'react'
import { AccountContext } from '../../../lib/account-contexts/types'
import { accountContextFor, loadAccountContexts } from '../../../lib/account-contexts/utils'
import { loadManagedTeams } from '../../../lib/team-access'
import { supabase } from '../../../lib/supabase'

// Carga la cuenta, sus roles y sus contextos (personal, equipo, organización) para armar el menú.
export function useAccountNavigation() {
  const [accountType, setAccountType] = useState('')
  const [isTrainer, setIsTrainer] = useState(false)
  const [isStaff, setIsStaff] = useState(false)
  const [isPlatformAdmin, setIsPlatformAdmin] = useState(false)
  // Roles de la cuenta de persona (atleta, entrenador, staff, directivo), de todas las fuentes.
  const [personRoles, setPersonRoles] = useState<string[]>([])
  const [contexts, setContexts] = useState<AccountContext[]>([])
  // Hasta que cargan las vistas de la cuenta, el menú usa la última lista que se mostró (guardada en el navegador).
  const [navReady, setNavReady] = useState(false)
  const [activeContextId, setActiveContextId] = useState('')

  useEffect(() => {
    let active = true

    async function loadAccountType() {
      if (!supabase) return setNavReady(true)
      const { data } = await supabase.auth.getUser()
      if (!active) return
      setAccountType(data.user?.user_metadata?.account_type ?? '')
      if (!data.user) return setNavReady(true)
      const metadataRoles = Array.isArray(data.user?.user_metadata?.roles) ? data.user.user_metadata.roles : []
      const [{ data: storedRoles }, accountContexts, managedTeams] = await Promise.all([
        supabase.from('user_roles').select('role').eq('user_id', data.user.id),
        loadAccountContexts(data.user.id),
        loadManagedTeams(data.user.id),
      ])
      setIsTrainer(metadataRoles.includes('entrenador') || Boolean(storedRoles?.some(({ role }) => role === 'entrenador')))
      setIsStaff(metadataRoles.includes('staff') || Boolean(storedRoles?.some(({ role }) => role === 'staff')))
      const { data: admin } = await supabase.from('platform_update_admins').select('user_id').eq('user_id', data.user.id).maybeSingle()
      if (!active) return
      setIsPlatformAdmin(Boolean(admin))
      const fallbackContexts: AccountContext[] = managedTeams.map((team) => ({
        id: `team:${team.id}:${team.role}`,
        contextType: 'team',
        teamId: team.id,
        organizationId: null,
        name: team.name,
        discipline: team.discipline,
        organizationType: null,
        role: team.role === 'owner' ? 'directivo' : (team.role as AccountContext['role']),
        roleLabel: null,
      }))
      const contextsByKey = new Map<string, AccountContext>()
      for (const context of [...accountContexts, ...fallbackContexts]) {
        const key = `${context.contextType}:${context.teamId ?? context.organizationId ?? context.role}`
        if (!contextsByKey.has(key)) contextsByKey.set(key, context)
      }
      const availableContexts = [...contextsByKey.values()]
      setContexts(availableContexts)
      setPersonRoles(
        Array.from(
          new Set(
            [...metadataRoles, ...(storedRoles ?? []).map(({ role }) => role), ...availableContexts.filter((context) => context.contextType !== 'organization').map((context) => context.role)].filter(
              (role): role is string => ['atleta', 'entrenador', 'staff', 'directivo'].includes(role)
            )
          )
        )
      )
      // Persona: la vista es siempre la personal (calendario y secciones unidas de todos sus roles).
      const selectedContext = accountContextFor(availableContexts, data.user.user_metadata?.account_type)
      setActiveContextId(selectedContext?.id ?? '')
      setNavReady(true)
    }
    void loadAccountType()

    const refreshRoles = () => {
      void loadAccountType()
    }
    window.addEventListener('athlonx-roles-updated', refreshRoles)
    return () => {
      active = false
      window.removeEventListener('athlonx-roles-updated', refreshRoles)
    }
  }, [])

  return { accountType, isTrainer, isStaff, isPlatformAdmin, personRoles, contexts, navReady, activeContextId }
}
