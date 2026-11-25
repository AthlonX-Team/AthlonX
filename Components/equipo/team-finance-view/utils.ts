'use client'

import { Cuotas } from './cuotas'
import { Movimientos } from './movimientos'
import { Presupuesto } from './presupuesto'
import { Resumen } from './resumen'
import { FinanceTab } from './types'

export const TABS: Array<[FinanceTab, string]> = [
  ['resumen', 'Resumen'],
  ['movimientos', 'Movimientos'],
  ['cuotas', 'Cuotas'],
  ['presupuesto', 'Presupuesto'],
  ['estadisticas', 'Estadísticas'],
  ['yappy', 'Cobros con Yappy'],
]
