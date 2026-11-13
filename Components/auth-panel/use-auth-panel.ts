'use client'

import type { AuthView } from './types'
import { useAuthActions } from './use-auth-actions'
import { useAuthState } from './use-auth-state'

// Estado y acciones del panel de acceso, en un solo objeto para las secciones de la vista.
export function useAuthPanel(initialMode: AuthView) {
  const state = useAuthState(initialMode)
  const actions = useAuthActions(state)
  return { ...state, ...actions }
}

export type AuthVm = ReturnType<typeof useAuthPanel>
