import { NextResponse } from 'next/server'
import { adminClient, exchangeCode, loadConfig, redirectUri } from '../../../../lib/server/google-calendar/utils'
import { setupConnection } from '../../../../lib/server/google-calendar/utils-3'
import { logRouteError } from '../../../../lib/server/route-errors'

export const dynamic = 'force-dynamic'

// Google vuelve aquí con el permiso. Se guarda la conexión, se crea el calendario "AthlonX" y se cargan los eventos.
export async function GET(request: Request) {
  const url = new URL(request.url)
  const back = (status: string, reason?: string) => {
    const target = new URL('/mi-perfil', url.origin)
    target.searchParams.set('seccion', 'conexiones')
    target.searchParams.set('google', status)
    if (reason) target.searchParams.set('motivo', reason.slice(0, 160))
    return NextResponse.redirect(target)
  }
  const state = url.searchParams.get('state')
  const code = url.searchParams.get('code')
  if (url.searchParams.get('error')) return back('cancelado')
  if (!state || !code) return back('error', 'Faltan datos de Google.')
  try {
    const admin = adminClient()
    const { data: stateRow, error: stateError } = await admin.from('google_oauth_states').select('user_id, created_at').eq('state', state).maybeSingle()
    if (stateError) {
      logRouteError('google/callback', stateError)
      return back('error', stateError.message)
    }
    await admin.from('google_oauth_states').delete().eq('state', state)
    const row = stateRow as { user_id: string; created_at: string } | null
    if (!row || Date.now() - new Date(row.created_at).getTime() > 15 * 60 * 1000) return back('error', 'La solicitud venció. Vuelve a intentarlo.')
    const config = await loadConfig(admin)
    const tokens = await exchangeCode(config, code, redirectUri(config, url.origin))
    await setupConnection(admin, config, row.user_id, tokens)
    return back('conectado')
  } catch (error) {
    logRouteError('google/callback', error)
    return back('error', error instanceof Error ? error.message : 'No se pudo conectar.')
  }
}
