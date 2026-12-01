import { NextResponse } from 'next/server'
import { GOOGLE_SCOPES, adminClient, loadConfig, redirectUri, userFromRequest } from '../../../../lib/server/google-calendar/utils'
import { routeError } from '../../../../lib/server/route-errors'

export const dynamic = 'force-dynamic'

// Devuelve la dirección de Google para dar permiso. El navegador manda el token de su sesión.
export async function POST(request: Request) {
  try {
    const admin = adminClient()
    const user = await userFromRequest(admin, request)
    if (!user) return NextResponse.json({ error: 'Inicia sesión para conectar tu calendario.' }, { status: 401 })
    const config = await loadConfig(admin)
    if (!config.client_id || !config.client_secret) return NextResponse.json({ error: 'La conexión con Google todavía no está configurada.' }, { status: 503 })
    const { data: allowed } = await admin.rpc('google_calendar_allowed', { p_user: user.id })
    if (!allowed) return NextResponse.json({ error: 'Sincronizar con Google Calendar es parte del plan Pro.' }, { status: 403 })

    const state = crypto.randomUUID() + crypto.randomUUID().replace(/-/g, '')
    const { error: stateError } = await admin.from('google_oauth_states').insert({ state, user_id: user.id })
    if (stateError) return NextResponse.json({ error: `No se pudo preparar la conexión: ${stateError.message}` }, { status: 500 })
    const params = new URLSearchParams({
      client_id: config.client_id,
      redirect_uri: redirectUri(config, new URL(request.url).origin),
      response_type: 'code',
      scope: GOOGLE_SCOPES.join(' '),
      access_type: 'offline',
      // Siempre deja elegir la cuenta de Google (puede ser distinta del correo de AthlonX) y pide el permiso permanente.
      prompt: 'select_account consent',
      state,
    })
    return NextResponse.json({ url: `https://accounts.google.com/o/oauth2/v2/auth?${params}` })
  } catch (error) {
    return routeError('google/connect', error, 'No se pudo iniciar la conexión.')
  }
}
