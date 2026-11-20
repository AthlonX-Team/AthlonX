'use client'

import { useEffect, useState } from 'react'
import { supabase } from './supabase'

// Ventana en la que un inicio de sesión con Google cuenta como reciente para crear contraseña o eliminar la cuenta.
export const RECENT_SIGN_IN_MS = 10 * 60 * 1000

export type PasswordStatus = {
  // null mientras carga.
  hasPassword: boolean | null
  usesGoogle: boolean
  recentSignIn: boolean
}

// Si la cuenta tiene contraseña (lo responde la base, sin exponerla) y si entra con Google.
export function usePasswordStatus(refreshKey = 0): PasswordStatus {
  const [status, setStatus] = useState<PasswordStatus>({ hasPassword: null, usesGoogle: false, recentSignIn: false })

  useEffect(() => {
    let active = true
    async function load() {
      if (!supabase) return
      const [{ data: userData }, { data: has }] = await Promise.all([supabase.auth.getUser(), supabase.rpc('my_has_password')])
      const user = userData.user
      if (!active || !user) return
      const providers = (user.app_metadata?.providers as string[] | undefined) ?? [user.app_metadata?.provider as string]
      const lastSignIn = user.last_sign_in_at ? new Date(user.last_sign_in_at).getTime() : 0
      setStatus({ hasPassword: has === true, usesGoogle: providers.includes('google'), recentSignIn: Date.now() - lastSignIn < RECENT_SIGN_IN_MS })
    }
    void load()
    return () => {
      active = false
    }
  }, [refreshKey])

  return status
}

// Vuelve a pedir la cuenta de Google y regresa a la página indicada.
export async function reauthWithGoogle(returnPath: string) {
  if (!supabase) return 'La conexión no está disponible.'
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${window.location.origin}${returnPath}`, queryParams: { prompt: 'select_account' } },
  })
  return error?.message ?? null
}
