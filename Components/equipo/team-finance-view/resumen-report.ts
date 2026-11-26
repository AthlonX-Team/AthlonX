import { downloadCsv, printReport } from '../../organizacion/plan-ui/utils'
import { money, totals, type Movement } from '../finance-shared'

const monthNames = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']

// Periodo del reporte: un año completo o un mes ("AAAA-MM").
export type ReportPeriod = { kind: 'anio'; year: number } | { kind: 'mes'; month: string }

export function periodLabel(period: ReportPeriod) {
  if (period.kind === 'anio') return `Año ${period.year}`
  const [year, month] = period.month.split('-').map(Number)
  return `${monthNames[month - 1]} ${year}`
}

// Movimientos que caen dentro del periodo (por fecha del movimiento).
export function inPeriod(movements: Movement[], period: ReportPeriod) {
  const prefix = period.kind === 'anio' ? `${period.year}-` : `${period.month}-`
  return movements.filter((m) => m.occurred_on.startsWith(prefix))
}

// Estado de resultados por categoría del periodo elegido: PDF (impresión) o CSV.
export function downloadPeriodReport(movements: Movement[], period: ReportPeriod, teamName: string, pdf: boolean) {
  const periodMovs = inPeriod(movements, period)
  const season = totals(periodMovs)
  const byCat = new Map<string, { ing: number; gas: number }>()
  for (const m of periodMovs) {
    if (m.kind === 'transferencia') continue
    const k = m.category ?? 'Otros'
    const v = byCat.get(k) ?? { ing: 0, gas: 0 }
    if (m.kind === 'ingreso') v.ing += m.amount
    else v.gas += m.amount
    byCat.set(k, v)
  }
  const header = ['Categoría', 'Ingresos', 'Gastos', 'Neto']
  const rows = [...byCat.entries()].map(([k, v]) => [k, money(v.ing), money(v.gas), money(v.ing - v.gas)])
  rows.push(['Total', money(season.ingresos), money(season.gastos), money(season.saldo)])
  const label = periodLabel(period)
  if (pdf) printReport(`Estado de resultados · ${teamName} · ${label}`, header, rows)
  else downloadCsv(`estado-de-resultados-${period.kind === 'anio' ? period.year : period.month}.csv`, header, rows)
}
