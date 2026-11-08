// Feriados nacionales de Panamá, calculados en el código para cualquier año (no dependen de ninguna API).
// Fechas fijas más Carnaval (lunes y martes) y Viernes Santo, que dependen de la fecha de Pascua.
import type { FeedItem } from './athlete-calendar'

type Holiday = { date: string; name: string }

const FIXED: Array<[month: number, day: number, name: string]> = [
  [1, 1, 'Año Nuevo'],
  [1, 9, 'Día de los Mártires'],
  [5, 1, 'Día del Trabajo'],
  [11, 3, 'Separación de Panamá de Colombia'],
  [11, 4, 'Día de los Símbolos Patrios'],
  [11, 5, 'Consolidación de la Separación (Colón)'],
  [11, 10, 'Primer Grito de Independencia (La Villa de Los Santos)'],
  [11, 28, 'Independencia de Panamá de España'],
  [12, 8, 'Día de las Madres'],
  [12, 20, 'Día de Duelo Nacional'],
  [12, 25, 'Navidad'],
]

const pad = (value: number) => String(value).padStart(2, '0')
const iso = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

// Domingo de Pascua (calendario gregoriano, algoritmo anónimo de Meeus/Jones/Butcher).
function easterSunday(year: number) {
  const a = year % 19
  const b = Math.floor(year / 100)
  const c = year % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const month = Math.floor((h + l - 7 * m + 114) / 31)
  const day = ((h + l - 7 * m + 114) % 31) + 1
  return new Date(year, month - 1, day)
}

function shift(date: Date, days: number) {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

export function panamaHolidays(year: number): Holiday[] {
  const easter = easterSunday(year)
  const movable: Holiday[] = [
    { date: iso(shift(easter, -48)), name: 'Lunes de Carnaval' },
    { date: iso(shift(easter, -47)), name: 'Martes de Carnaval' },
    { date: iso(shift(easter, -2)), name: 'Viernes Santo' },
  ]
  const fixed = FIXED.map(([month, day, name]) => ({ date: `${year}-${pad(month)}-${pad(day)}`, name }))
  return [...fixed, ...movable].sort((left, right) => left.date.localeCompare(right.date))
}

// Feriados como eventos de todo el día (solo lectura) para el rango visible del calendario.
// rows: los que trae Google (tabla public_holidays). Si no hay, se usan los calculados aquí como respaldo.
export function holidayItems(from: Date, to: Date, rows?: Array<{ holiday_date: string; name: string }> | null): FeedItem[] {
  const items: FeedItem[] = []
  const source: Holiday[] = rows && rows.length
    ? rows.map((row) => ({ date: row.holiday_date, name: row.name }))
    : Array.from({ length: to.getFullYear() - from.getFullYear() + 1 }, (_, index) => panamaHolidays(from.getFullYear() + index)).flat()
  {
    for (const holiday of source) {
      const [y, m, d] = holiday.date.split('-').map(Number)
      const start = new Date(y, m - 1, d, 0, 0, 0)
      const end = new Date(y, m - 1, d, 23, 59, 0)
      if (end < from || start >= to) continue
      items.push({
        source: 'holiday',
        id: `feriado-${holiday.date}-${holiday.name}`,
        owner_id: null,
        owner_name: 'Feriado nacional',
        title: holiday.name,
        description: null,
        location: null,
        event_type: 'holiday',
        starts_at: start.toISOString(),
        ends_at: end.toISOString(),
        all_day: true,
        occurrence: 0,
        repeat_rule: 'none',
        my_response: null,
        can_edit: false,
      })
    }
  }
  return items
}
