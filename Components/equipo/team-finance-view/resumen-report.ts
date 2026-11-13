import { downloadCsv, printReport } from '../../organizacion/plan-ui/utils'
import { money, totals, type Movement } from '../finance-shared'

// Estado de resultados del año por categoría: PDF (impresión) o CSV.
export function downloadSeasonReport(seasonMovs: Movement[], season: ReturnType<typeof totals>, teamName: string, pdf: boolean) {
  const byCat = new Map<string, { ing: number; gas: number }>()
  for (const m of seasonMovs) {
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
  if (pdf) printReport(`Estado de resultados · ${teamName}`, header, rows)
  else downloadCsv('estado-de-resultados.csv', header, rows)
}
