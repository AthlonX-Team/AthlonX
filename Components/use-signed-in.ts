'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

// ¿Hay una sesión iniciada? Devuelve null mientras se consulta, para no mostrar un botón equivocado.
export function useSignedIn(): boolean | null {
  const [signedIn, setSignedIn] = useState<boolean | null>(null)

  useEffect(() => {
    const client = supabase
    if (!client) return
    let active = true
    void client.auth.getSession().then(({ data }) => {
      if (active) setSignedIn(Boolean(data.session))
    })
    const { data } = client.auth.onAuthStateChange((_event, session) => setSignedIn(Boolean(session)))
    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [])

  return signedIn
}
