import { NextResponse } from 'next/server'
import { adminClient, isInternalCall, loadConfig } from '../../../../lib/server/google-calendar'

export const dynamic = 'force-dynamic'

// Calendario público de feriados de Panamá en Google (nombres en español). Lo mantiene Google, incluidos los decretos.
const HOLIDAY_CALENDAR = 'es.pa#holiday@group.v.calendar.google.com'

// Tarea diaria (desde la base): trae los feriados de este año y del siguiente y los guarda en public_holidays.
export async function POST(request: Request) {
  try {
    const admin = adminClient()
    const config = await loadConfig(admin)
    if (!isInternalCall(request, config)) return NextResponse.json({ error: 'No autorizado.' }, { status: 401 })
    if (!config.api_key) return NextResponse.json({ error: 'Falta google_api_key en el Vault.' }, { status: 503 })

    const year = new Date().getFullYear()
    const params = new URLSearchParams({
      key: config.api_key,
      timeMin: `${year}-01-01T00:00:00Z`,
      timeMax: `${year + 2}-01-01T00:00:00Z`,
      singleEvents: 'true',
      maxResults: '250',
      orderBy: 'startTime',
    })
    const response = await fetch(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(HOLIDAY_CALENDAR)}/events?${params}`)
    const body = await response.json() as { items?: Array<{ summary?: string; description?: string; start?: { date?: string } }>; error?: { message?: string } }
    if (!response.ok) return NextResponse.json({ error: body.error?.message ?? `Google respondió ${response.status}.` }, { status: 502 })

    const rows = (body.items ?? [])
      .filter((item) => item.start?.date && item.summary)
      .map((item) => ({ holiday_date: item.start!.date!, name: item.summary!.trim(), kind: item.description?.trim() || null, updated_at: new Date().toISOString() }))
    if (!rows.length) return NextResponse.json({ error: 'Google no devolvió feriados.' }, { status: 502 })

    // Se reemplaza el rango completo, así un feriado que Google quitó también desaparece.
    await admin.from('public_holidays').delete().gte('holiday_date', `${year}-01-01`).lt('holiday_date', `${year + 2}-01-01`)
    const { error } = await admin.from('public_holidays').upsert(rows, { onConflict: 'holiday_date,name' })
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ saved: rows.length })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'error' }, { status: 500 })
  }
}
