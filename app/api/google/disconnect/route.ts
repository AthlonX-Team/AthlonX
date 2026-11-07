import { NextResponse } from 'next/server'
import { adminClient, disconnect, loadConfig, userFromRequest } from '../../../../lib/server/google-calendar'

export const dynamic = 'force-dynamic'

// Desconecta Google Calendar: borra el calendario "AthlonX" de Google, retira el permiso y la conexión.
export async function POST(request: Request) {
  try {
    const admin = adminClient()
    const user = await userFromRequest(admin, request)
    if (!user) return NextResponse.json({ error: 'Inicia sesión.' }, { status: 401 })
    await disconnect(admin, await loadConfig(admin), user.id)
    return NextResponse.json({ ok: true })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'No se pudo desconectar.' }, { status: 500 })
  }
}
