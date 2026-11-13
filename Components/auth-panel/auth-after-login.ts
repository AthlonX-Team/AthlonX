'use client'

import type { User } from '@supabase/supabase-js'
import type { useRouter } from 'next/navigation'
import { loadAccountContexts } from '../../lib/account-contexts/utils';
import { supabase } from '../../lib/supabase'

type Router = ReturnType<typeof useRouter>

// Después de entrar o registrarse: elige el contexto activo, cierra el modal y lleva a la vista correcta.
export async function routeAfterAuth(user: User | null | undefined, isRegister: boolean, router: Router) {
  const contexts = !isRegister && user ? await loadAccountContexts(user.id) : []
  const storedContextId = window.localStorage.getItem('athlonx-active-context-id')
  // Persona: vista personal (una sola vista con todos sus roles). Equipo y organización: su propio contexto.
  const loginType = user?.user_metadata?.account_type
  const ownType = loginType === 'equipo' ? 'team' : loginType === 'organizacion' ? 'organization' : 'personal'
  const storedSelected = contexts.find((context) => context.id === storedContextId)
  const selectedContext = (storedSelected?.contextType === ownType ? storedSelected : null)
    ?? contexts.find((context) => context.contextType === ownType)
    ?? contexts[0]
  if (selectedContext) {
    window.localStorage.setItem('athlonx-active-context-id', selectedContext.id)
    if (selectedContext.teamId) window.localStorage.setItem('athlonx-active-team-id', selectedContext.teamId)
  }
  // Cierra el modal de acceso: el usuario ya entró y no debe quedar sobre el panel.
  window.dispatchEvent(new Event('athlonx-auth-done'))
  // Los roles del panel administrativo entran directo a su panel; el resto sigue en la plataforma.
  const { data: platformAccess } = supabase
    ? await supabase.rpc('platform_my_access')
    : { data: null }
  router.push(platformAccess ? (platformAccess.must_change_password ? '/cambiar-contrasena' : '/panel-admin') : '/busqueda')
}
