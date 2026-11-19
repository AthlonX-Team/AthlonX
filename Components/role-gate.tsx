'use client'

import { useEffect, useLayoutEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import type { LucideIcon } from 'lucide-react'
import { Briefcase, Check, ClipboardList, Info, Trophy, Wrench } from 'lucide-react'
import { loadAccountContexts } from '../lib/account-contexts/utils'
import { supabase } from '../lib/supabase'
import { Button, Card, CardHeader, Notice, cx } from './mi-equipo/ui'
import { ChooseRolePanel } from './choose-role-panel';
import { PanelOnlyNotice } from './panel-only-notice'

// Secciones que se pueden usar sin rol deportivo: buscar, ver avisos (por ejemplo, una invitación) y el perfil.
const freePaths = ['/busqueda', '/notificaciones', '/mi-perfil', '/perfil', '/configuracion']
export const CACHE_KEY = 'athlonx-has-role'

export const roleOptions: Array<{ value: string; label: string; description: string; icon: LucideIcon }> = [
  { value: 'atleta', label: 'Atleta', description: 'Juegas o entrenas en un equipo.', icon: Trophy },
  { value: 'entrenador', label: 'Entrenador', description: 'Diriges entrenamientos y convocatorias.', icon: ClipboardList },
  { value: 'staff', label: 'Staff', description: 'Apoyas al equipo: médico, utilero, analista…', icon: Wrench },
  { value: 'directivo', label: 'Directivo', description: 'Administras un equipo o club.', icon: Briefcase },
]

// Cuenta de persona sin rol: el menú muestra todo, pero fuera de las secciones libres el contenido se reemplaza
// por el panel "Elige tu rol deportivo". Al guardar, se muestra la sección según los roles elegidos.
export function RoleGate({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? ''
  const [state, setState] = useState<'loading' | 'ok' | 'norole' | 'panel'>('loading')

  useLayoutEffect(() => {
    try {
      const cached = window.localStorage.getItem(CACHE_KEY)
      if (cached === '1') setState('ok')
      if (cached === '0') setState('norole')
    } catch {
      /* sin almacenamiento */
    }
  }, [])

  useEffect(() => {
    let active = true
    async function check() {
      if (!supabase) return setState('ok')
      const { data } = await supabase.auth.getUser()
      if (!active) return
      const user = data.user
      const accountType = user?.user_metadata?.account_type
      // Cuenta solo del panel administrativo: en la plataforma su correo no está registrado.
      if (user?.app_metadata?.panel_only === true) return setState('panel')
      if (!user || accountType === 'equipo' || accountType === 'organizacion') return setState('ok')
      const [{ data: roles }, contexts] = await Promise.all([supabase.from('user_roles').select('role').eq('user_id', user.id), loadAccountContexts(user.id)])
      if (!active) return
      const hasRole = Boolean(roles?.length) || contexts.some((context) => context.contextType !== 'organization')
      try {
        window.localStorage.setItem(CACHE_KEY, hasRole ? '1' : '0')
      } catch {
        /* sin almacenamiento */
      }
      setState(hasRole ? 'ok' : 'norole')
    }
    void check()
    const refresh = () => {
      void check()
    }
    window.addEventListener('athlonx-roles-updated', refresh)
    return () => {
      active = false
      window.removeEventListener('athlonx-roles-updated', refresh)
    }
  }, [])

  if (state === 'panel') return <PanelOnlyNotice />
  const free = freePaths.some((path) => pathname === path || pathname.startsWith(`${path}/`))
  if (state !== 'norole' || free) return <>{children}</>
  return <ChooseRolePanel onSaved={() => setState('ok')} />
}

