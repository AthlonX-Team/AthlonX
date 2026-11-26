'use client'

import { ActiveTeam } from '../team-plan/types'

export type FinanceTab = 'resumen' | 'movimientos' | 'cuotas' | 'presupuesto' | 'estadisticas' | 'yappy'
export type Msg = { tone: 'success' | 'danger'; text: string } | null
export type Usage = ActiveTeam['usage']
export type FeeRow = { user_id: string; player_name: string; division_id: string | null; division_name: string | null; fee: number; status: 'pagado' | 'pendiente' | 'exento'; pending_months: number; avatar_url?: string | null }
export type Budget = { id: string; name: string; starts_on: string; ends_on: string; is_active: boolean; team_budget_lines: Array<{ category: string; amount: number }> }
export type Stats = {
  monthly: Array<{ mes: string; ingresos: number; gastos: number }>
  gastos_categoria: Array<{ categoria: string; total: number }>
  ingresos_fuente: Array<{ categoria: string; total: number }>
  cuotas: { pagadas: number; total: number }
  morosos: Array<{ nombre: string; meses: number; monto: number }>
  proyeccion: number
  saldo_temporada: number
  temporada: { desde: string; hasta: string }
  costo_jugador_mes?: number | null
  costo_partido?: number | null
  temporadas?: Array<{ anio: number; ingresos: number; gastos: number }>
}
