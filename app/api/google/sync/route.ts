import { NextResponse } from 'next/server'
import { adminClient, isInternalCall, loadConfig } from '../../../../lib/server/google-calendar/utils'
import { processQueue } from '../../../../lib/server/google-calendar/utils-2'
import { routeError } from '../../../../lib/server/route-errors'

export const dynamic = 'force-dynamic'

// La base de datos llama aquí cuando cambia un evento: se lleva el cambio a los calendarios de Google conectados.
export async function POST(request: Request) {
  try {
    const admin = adminClient()
    const config = await loadConfig(admin)
    if (!isInternalCall(request, config)) return NextResponse.json({ error: 'No autorizado.' }, { status: 401 })
    const processed = await processQueue(admin, config)
    return NextResponse.json({ processed })
  } catch (error) {
    return routeError('google/sync', error, 'error')
  }
}
