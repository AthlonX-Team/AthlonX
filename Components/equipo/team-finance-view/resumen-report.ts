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

function esc(value: string | number | null | undefined) {
  return String(value ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string)
}

function dayLabel(iso: string) {
  const [year, month, day] = iso.split('-').map(Number)
  return `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`
}

const signed = (value: number) => (value < 0 ? `−${money(-value)}` : money(value))

// Estado de resultados del periodo en una hoja lista para imprimir o guardar como PDF:
// escudo y nombre del equipo, resumen, tabla por categoría y detalle de movimientos.
// Los colores son fijos (es un documento impreso, no lee los tokens del panel).
export function downloadPeriodReport(movements: Movement[], period: ReportPeriod, team: { name: string; logoUrl: string | null }) {
  const win = window.open('', '_blank')
  if (!win) return
  const periodMovs = inPeriod(movements, period).filter((m) => m.kind !== 'transferencia')
  const sum = totals(periodMovs)
  const byCat = new Map<string, { ing: number; gas: number }>()
  for (const m of periodMovs) {
    const key = m.category ?? 'Otros'
    const value = byCat.get(key) ?? { ing: 0, gas: 0 }
    if (m.kind === 'ingreso') value.ing += Number(m.amount)
    else value.gas += Number(m.amount)
    byCat.set(key, value)
  }
  const categories = [...byCat.entries()].sort((a, b) => b[1].ing + b[1].gas - (a[1].ing + a[1].gas))
  const detail = [...periodMovs].sort((a, b) => a.occurred_on.localeCompare(b.occurred_on))
  const label = periodLabel(period)
  const title = `Estado de resultados · ${team.name} · ${label}`
  const origin = window.location.origin
  const generated = new Intl.DateTimeFormat('es-PA', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date())
  const initial = esc(team.name.trim().charAt(0).toUpperCase() || 'E')
  const crest = team.logoUrl ? `<img class="crest" src="${esc(team.logoUrl)}" alt="">` : `<div class="crest initial">${initial}</div>`

  win.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${esc(title)}</title>
<style>
@page { size: A4; margin: 0 }
* { box-sizing: border-box }
body { margin: 0; padding: 16mm 15mm; font-family: Inter, Arial, sans-serif; color: #0b1620; -webkit-print-color-adjust: exact; print-color-adjust: exact }
header { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding-bottom: 16px; border-bottom: 3px solid #b4ff45 }
.team { display: flex; align-items: center; gap: 14px; min-width: 0 }
.crest { width: 64px; height: 64px; object-fit: contain; border-radius: 12px; flex-shrink: 0 }
.initial { display: flex; align-items: center; justify-content: center; background: #0b1620; color: #b4ff45; font-size: 28px; font-weight: 800 }
.team h1 { margin: 0; font-size: 22px; line-height: 1.15 }
.team p { margin: 4px 0 0; font-size: 12px; color: #52606b; text-transform: uppercase; letter-spacing: .12em; font-weight: 700 }
.brand { text-align: right; flex-shrink: 0 }
.brand img { height: 52px; display: block; margin: -10px -8px -6px auto }
.brand span { display: block; margin-top: 4px; font-size: 13px; font-weight: 700; text-transform: capitalize }
.cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin: 20px 0 22px }
.card { border: 1px solid #dbe3ea; border-radius: 12px; padding: 12px 14px }
.card small { display: block; font-size: 10px; text-transform: uppercase; letter-spacing: .12em; color: #52606b; font-weight: 700 }
.card strong { display: block; margin-top: 6px; font-size: 22px; font-variant-numeric: tabular-nums }
.card.net { background: #0b1620; border-color: #0b1620; color: #fff }
.card.net small { color: #b4ff45 }
h2 { margin: 0 0 8px; font-size: 13px; text-transform: uppercase; letter-spacing: .12em }
table { width: 100%; border-collapse: collapse; font-size: 12px; margin-bottom: 22px }
th { text-align: left; font-size: 10px; text-transform: uppercase; letter-spacing: .1em; color: #52606b; padding: 8px; border-bottom: 1px solid #c7d2db }
td { padding: 8px; border-bottom: 1px solid #e6ecf1; vertical-align: top }
.num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap }
tr.total td { font-weight: 800; border-top: 2px solid #0b1620; border-bottom: 0 }
.date { white-space: nowrap; font-variant-numeric: tabular-nums }
.in { color: #2f7a00 } .out { color: #b42318 }
.empty { padding: 18px; text-align: center; color: #52606b; border: 1px dashed #c7d2db; border-radius: 12px; font-size: 12px; margin-bottom: 22px }
tr { break-inside: avoid }
footer { margin-top: 8px; padding-top: 10px; border-top: 1px solid #dbe3ea; font-size: 10px; color: #52606b; display: flex; justify-content: space-between }
</style></head><body>
<header>
  <div class="team">${crest}<div><h1>${esc(team.name)}</h1><p>Estado de resultados</p></div></div>
  <div class="brand"><img src="${origin}/Logo/Horizontal-oscuro.png" alt="AthlonX"><span>${esc(label)}</span></div>
</header>
<section class="cards">
  <div class="card"><small>Ingresos</small><strong class="in">${money(sum.ingresos)}</strong></div>
  <div class="card"><small>Gastos</small><strong class="out">${money(sum.gastos)}</strong></div>
  <div class="card net"><small>Resultado neto</small><strong>${signed(sum.saldo)}</strong></div>
</section>
<h2>Por categoría</h2>
${
  categories.length
    ? `<table><thead><tr><th>Categoría</th><th class="num">Ingresos</th><th class="num">Gastos</th><th class="num">Neto</th></tr></thead><tbody>
${categories.map(([name, v]) => `<tr><td>${esc(name)}</td><td class="num">${money(v.ing)}</td><td class="num">${money(v.gas)}</td><td class="num">${signed(v.ing - v.gas)}</td></tr>`).join('')}
<tr class="total"><td>Total</td><td class="num">${money(sum.ingresos)}</td><td class="num">${money(sum.gastos)}</td><td class="num">${signed(sum.saldo)}</td></tr>
</tbody></table>`
    : `<div class="empty">No hay movimientos en ${esc(label.toLowerCase())}.</div>`
}
${
  detail.length
    ? `<h2>Detalle de movimientos (${detail.length})</h2>
<table><thead><tr><th>Fecha</th><th>Concepto</th><th>Categoría</th><th class="num">Monto</th></tr></thead><tbody>
${detail.map((m) => `<tr><td class="date">${dayLabel(m.occurred_on)}</td><td>${esc(m.concept)}</td><td>${esc(m.category ?? 'Otros')}</td><td class="num ${m.kind === 'ingreso' ? 'in' : 'out'}">${m.kind === 'ingreso' ? '+' : '−'}${money(Number(m.amount))}</td></tr>`).join('')}
</tbody></table>`
    : ''
}
<footer><span>Generado por AthlonX el ${esc(generated)}</span><span>athlonx.world</span></footer>
<script>
// Imprime cuando cargaron el escudo y el logo (o fallaron), para que salgan en el PDF.
window.onload = function () { setTimeout(function () { window.print() }, 150) }
</script>
</body></html>`)
  win.document.close()
}
