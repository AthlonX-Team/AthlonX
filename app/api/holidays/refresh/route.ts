import { NextResponse } from 'next/server'
import { adminClient, isInternalCall, loadConfig } from '../../../../lib/server/google-calendar/utils'
import { logRouteError, routeError } from '../../../../lib/server/route-errors'

export const dynamic = 'force-dynamic'

type GoogleHoliday = { summary?: string; description?: string; start?: { date?: string } }

// Tarea diaria (desde la base): para cada país que alguien usa en AthlonX, trae los feriados de este año
// y del siguiente desde su calendario público de Google (en español) y los guarda en public_holidays.
export async function POST(request: Request) {
  try {
    const admin = adminClient()
    const config = await loadConfig(admin)
    if (!isInternalCall(request, config)) return NextResponse.json({ error: 'No autorizado.' }, { status: 401 })
    if (!config.api_key) return NextResponse.json({ error: 'Falta google_api_key en el Vault.' }, { status: 503 })

    const { data: countries, error: countriesError } = await admin.rpc('holiday_countries_in_use')
    if (countriesError) return NextResponse.json({ error: countriesError.message }, { status: 500 })

    const year = new Date().getFullYear()
    const results: Record<string, number | string> = {}
    for (const { country_code, calendar_id } of (countries ?? []) as Array<{ country_code: string; calendar_id: string }>) {
      // Un país que falla (red, Google) no detiene a los demás.
      try {
        const params = new URLSearchParams({
          key: config.api_key,
          timeMin: `${year}-01-01T00:00:00Z`,
          timeMax: `${year + 2}-01-01T00:00:00Z`,
          singleEvents: 'true',
          maxResults: '250',
          orderBy: 'startTime',
        })
        const response = await fetch(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendar_id)}/events?${params}`)
        const body = (await response.json().catch(() => ({}))) as { items?: GoogleHoliday[]; error?: { message?: string } }
        if (!response.ok) {
          results[country_code] = body.error?.message ?? `Google respondió ${response.status}.`
          continue
        }

        const now = new Date().toISOString()
        const rows = (body.items ?? [])
          .filter((item) => item.start?.date && item.summary)
          // Google mezcla feriados ("Día festivo") con celebraciones que no son días libres (Nochebuena, Jueves Santo…): esas se omiten.
          .filter((item) => !/^(celebraci[oó]n|observance)/i.test(item.description?.trim() ?? ''))
          .map((item) => ({ country_code, holiday_date: item.start!.date!, name: item.summary!.trim(), kind: item.description?.trim().split('\n')[0] || null, updated_at: now }))
        // Si Google no devuelve nada, se conservan los que ya había.
        if (!rows.length) {
          results[country_code] = 'Google no devolvió feriados.'
          continue
        }

        // Se reemplaza el rango completo del país, así un feriado que Google quitó también desaparece.
        const { error: deleteError } = await admin
          .from('public_holidays')
          .delete()
          .eq('country_code', country_code)
          .gte('holiday_date', `${year}-01-01`)
          .lt('holiday_date', `${year + 2}-01-01`)
        if (deleteError) throw new Error(deleteError.message)
        const { error } = await admin.from('public_holidays').upsert(rows, { onConflict: 'country_code,holiday_date,name' })
        results[country_code] = error ? error.message : rows.length
        if (error) logRouteError(`holidays/refresh ${country_code}`, error)
      } catch (failure) {
        logRouteError(`holidays/refresh ${country_code}`, failure)
        results[country_code] = failure instanceof Error ? failure.message : 'error'
      }
    }
    return NextResponse.json({ results })
  } catch (error) {
    return routeError('holidays/refresh', error, 'error')
  }
}
