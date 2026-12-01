import { NextResponse } from 'next/server'
import { adminClient, isInternalCall, loadConfig } from '../../../../lib/server/google-calendar/utils'
import { logRouteError, routeError } from '../../../../lib/server/route-errors'

export const dynamic = 'force-dynamic'

type GeoPlace = {
  geonameId?: number
  name?: string
  adminName1?: string
  adminName2?: string
  countryCode?: string
  fcode?: string
  lat?: string
  lng?: string
  population?: number
}

// Quita acentos y pasa a minúsculas, para que «Panamá» y «panama» coincidan al buscar.
const normalize = (value: string) => value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

// Tarea diaria (desde la base): para cada país de holiday_countries trae las localidades más pobladas de GeoNames
// (ciudades y distritos) y las guarda en athlonx_places. Panamá queda incluido igual que los demás.
export async function POST(request: Request) {
  try {
    const admin = adminClient()
    const config = await loadConfig(admin)
    if (!isInternalCall(request, config)) return NextResponse.json({ error: 'No autorizado.' }, { status: 401 })
    if (!config.geonames_username) return NextResponse.json({ error: 'Falta geonames_username en el Vault.' }, { status: 503 })

    // Cada país corre en su propia ejecución (la base lo dispara así): una sola ejecución no alcanza el límite de llamadas de Cloudflare.
    const body = (await request.json().catch(() => ({}))) as { country?: string }
    let countries: Array<{ country_code: string }> = []
    if (body.country) {
      countries = [{ country_code: body.country.toUpperCase() }]
    } else {
      const { data, error: countriesError } = await admin.from('holiday_countries').select('country_code')
      if (countriesError) return NextResponse.json({ error: countriesError.message }, { status: 500 })
      countries = (data ?? []) as Array<{ country_code: string }>
    }

    const results: Record<string, number | string> = {}
    for (const { country_code } of countries) {
      // Un país que falla (red, GeoNames) no detiene a los demás.
      try {
        const rows: Array<Record<string, unknown>> = []
        const now = new Date().toISOString()
        // Hasta 3 páginas de 1000 por país, ordenadas por población.
        for (let page = 0; page < 3; page++) {
          const params = new URLSearchParams({
            country: country_code,
            featureClass: 'P',
            orderby: 'population',
            maxRows: '1000',
            startRow: String(page * 1000),
            style: 'FULL',
            username: config.geonames_username,
          })
          const response = await fetch(`http://api.geonames.org/searchJSON?${params}`)
          const body = (await response.json().catch(() => ({}))) as { geonames?: GeoPlace[]; status?: { message?: string } }
          if (!response.ok || body.status) {
            results[country_code] = body.status?.message ?? `GeoNames respondió ${response.status}.`
            break
          }
          const items = body.geonames ?? []
          for (const item of items) {
            const population = item.population ?? 0
            // Localidades con al menos 5.000 habitantes, o capitales de provincia o distrito aunque sean más pequeñas.
            const keep = population >= 5000 || item.fcode === 'PPLC' || item.fcode === 'PPLA' || item.fcode === 'PPLA2'
            if (!item.geonameId || !item.name || !keep) continue
            rows.push({
              geoname_id: item.geonameId,
              country_code,
              name: item.name,
              admin1: item.adminName1 || null,
              admin2: item.adminName2 || null,
              fcode: item.fcode || null,
              lat: item.lat ? Number(item.lat) : null,
              lng: item.lng ? Number(item.lng) : null,
              population,
              search_name: normalize(item.name),
              updated_at: now,
            })
          }
          if (items.length < 1000) break
        }
        if (!rows.length) {
          if (!results[country_code]) results[country_code] = 'GeoNames no devolvió lugares.'
          continue
        }
        // Se reemplazan los lugares del país, así uno que GeoNames quitó también desaparece.
        const { error: deleteError } = await admin.from('athlonx_places').delete().eq('country_code', country_code)
        if (deleteError) throw new Error(deleteError.message)
        // GeoNames puede repetir un lugar entre páginas; la base no admite dos veces el mismo en un guardado.
        const unique = [...new Map(rows.map((row) => [row.geoname_id, row])).values()]
        const { error } = await admin.from('athlonx_places').upsert(unique, { onConflict: 'geoname_id' })
        results[country_code] = error ? error.message : unique.length
        if (error) logRouteError(`places/refresh ${country_code}`, error)
      } catch (failure) {
        logRouteError(`places/refresh ${country_code}`, failure)
        results[country_code] = failure instanceof Error ? failure.message : 'error'
      }
    }
    return NextResponse.json({ results })
  } catch (error) {
    return routeError('places/refresh', error, 'error')
  }
}
