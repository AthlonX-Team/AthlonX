'use client'

import { useSearchParams } from 'next/navigation'
import type { FinanceTab } from './types'

// Enlace a una pestaña de Finanzas que conserva el equipo elegido (?equipo), si lo hay.
export function useFinanceHref() {
  const teamId = useSearchParams().get('equipo')
  return (tab: FinanceTab) => (teamId ? `/finanzas?equipo=${encodeURIComponent(teamId)}&tab=${tab}` : `/finanzas?tab=${tab}`)
}
