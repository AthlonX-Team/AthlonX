// Feriados oficiales como eventos de todo el día (solo lectura) para el rango visible del calendario.
// Vienen solo de la tabla public_holidays, que llena la tarea diaria desde el calendario público de Google.
// No hay fechas escritas en el código: si la tabla está vacía, no se muestran feriados.
import type { FeedItem } from './athlete-calendar'

export function holidayItems(from: Date, to: Date, rows?: Array<{ holiday_date: string; name: string }> | null): FeedItem[] {
  const items: FeedItem[] = []
  for (const row of rows ?? []) {
    const [y, m, d] = row.holiday_date.split('-').map(Number)
    const start = new Date(y, m - 1, d, 0, 0, 0)
    const end = new Date(y, m - 1, d, 23, 59, 0)
    if (end < from || start >= to) continue
    items.push({
      source: 'holiday',
      id: `feriado-${row.holiday_date}-${row.name}`,
      owner_id: null,
      owner_name: 'Feriado nacional',
      title: row.name,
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
  return items
}
