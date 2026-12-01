import { NextResponse } from 'next/server'
import { adminClient, isInternalCall, loadConfig } from '../../../../lib/server/google-calendar/utils'
import { runMaintenance } from '../../../../lib/server/google-calendar/utils-3'
import { routeError } from '../../../../lib/server/route-errors'

export const dynamic = 'force-dynamic'

// Tarea programada (cada 15 minutos, desde la base): renueva los avisos de Google, procesa la cola y recupera cambios.
export async function POST(request: Request) {
  try {
    const admin = adminClient()
    const config = await loadConfig(admin)
    if (!isInternalCall(request, config)) return NextResponse.json({ error: 'No autorizado.' }, { status: 401 })
    return NextResponse.json(await runMaintenance(admin, config))
  } catch (error) {
    return routeError('google/cron', error, 'error')
  }
}
