'use client'

import { useRouter } from 'next/navigation'
import { ReactNode, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

// Secciones solo para cuentas de organización (por ahora, Torneos). Las demás cuentas van a Búsqueda,
// donde pueden encontrar torneos con el filtro de torneos. La base de datos también bloquea crear torneos.
export function OrganizationOnly({ children }: { children: ReactNode }) {
  const router = useRouter()
  const [allowed, setAllowed] = useState<boolean | null>(null)

  useEffect(() => {
    let active = true
    void (async () => {
      if (!supabase) return
      const { data } = await supabase.auth.getUser()
      const ok = data.user?.user_metadata?.account_type === 'organizacion'
      if (!active) return
      setAllowed(ok)
      if (!ok) router.replace('/busqueda')
    })()
    return () => {
      active = false
    }
  }, [router])

  return allowed ? <>{children}</> : null
}
