import { NextResponse } from 'next/server'
import { adminClient, loadConfig } from '../../../../lib/server/google-calendar/utils'
import { connectionByChannel } from '../../../../lib/server/google-calendar/utils-3'
import { syncFromGoogle } from '../../../../lib/server/google-calendar/sync-inbound'
import { logRouteError } from '../../../../lib/server/route-errors'

export const dynamic = 'force-dynamic'

// Google avisa aquí cuando cambia el calendario "AthlonX" de una persona. Se leen los cambios y se aplican en AthlonX.
export async function POST(request: Request) {
  const channelId = request.headers.get('x-goog-channel-id')
  const channelToken = request.headers.get('x-goog-channel-token')
  const resourceState = request.headers.get('x-goog-resource-state')
  if (!channelId) return new NextResponse(null, { status: 400 })
  if (resourceState === 'sync') return new NextResponse(null, { status: 200 })
  try {
    const admin = adminClient()
    const userId = await connectionByChannel(admin, channelId, channelToken)
    if (!userId) return new NextResponse(null, { status: 200 })
    await syncFromGoogle(admin, await loadConfig(admin), userId)
  } catch (error) {
    // La tarea programada recupera lo que no se pudo leer ahora; igual queda registrado.
    logRouteError('google/webhook', error)
  }
  return new NextResponse(null, { status: 200 })
}
