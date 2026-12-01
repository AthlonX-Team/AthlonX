import { NextResponse } from 'next/server'
import { caller } from '../../../../lib/server/caller'
import { adminClient } from '../../../../lib/server/paguelofacil'
import { encryptSecret } from '../../../../lib/server/secret-box'
import { validateYappyMerchant, yappySigningKey, type YappyEnvironment } from '../../../../lib/server/yappy'
import { invalidBody, readJson, routeError } from '../../../../lib/server/route-errors'

export const dynamic = 'force-dynamic'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// Solo el dueño o un directivo del equipo, y solo con un plan que incluya cobros con Yappy.
async function authorize(request: Request, teamId: string) {
  const identity = await caller(request)
  if (!identity) return { error: NextResponse.json({ error: 'Inicia sesión.' }, { status: 401 }) }
  if (!UUID.test(teamId)) return { error: NextResponse.json({ error: 'Equipo no válido.' }, { status: 400 }) }
  const { data: manager } = await identity.client.rpc('team_is_manager', { p_team: teamId })
  if (manager !== true) return { error: NextResponse.json({ error: 'Solo el dueño o un directivo del equipo puede configurar Yappy.' }, { status: 403 }) }
  return { identity }
}

// Conecta o reemplaza las credenciales: primero las valida con Yappy y después guarda la clave cifrada.
export async function POST(request: Request) {
  try {
    const body = await readJson<{ teamId?: string; merchantId?: string; secretKey?: string; environment?: YappyEnvironment }>(request)
    if (!body) return invalidBody()
    const teamId = body.teamId ?? ''
    const auth = await authorize(request, teamId)
    if ('error' in auth) return auth.error
    const { data: plan } = await auth.identity.client.rpc('platform_account_plan', { p_account_type: 'equipo', p_account_id: teamId })
    if ((plan as { feature_flags?: Record<string, boolean> } | null)?.feature_flags?.cobros_yappy !== true) {
      return NextResponse.json({ error: 'Los cobros con Yappy están disponibles desde Equipo Pro.' }, { status: 403 })
    }

    const merchantId = (body.merchantId ?? '').trim()
    const secretKey = (body.secretKey ?? '').trim()
    const environment: YappyEnvironment = body.environment === 'pruebas' ? 'pruebas' : 'produccion'
    if (!merchantId || merchantId.length > 100) return NextResponse.json({ error: 'Escribe el ID de comercio.' }, { status: 400 })
    if (!secretKey || secretKey.length > 500) return NextResponse.json({ error: 'Escribe la clave secreta.' }, { status: 400 })
    try {
      yappySigningKey(secretKey)
    } catch {
      return NextResponse.json({ error: 'La clave secreta no tiene el formato de Yappy. Cópiala completa desde Yappy Comercial.' }, { status: 400 })
    }

    try {
      await validateYappyMerchant(merchantId, environment)
    } catch (invalid) {
      return routeError('equipos/yappy: comercio', invalid, 'Yappy no validó el comercio.', 400)
    }

    const { error } = await adminClient()
      .from('team_yappy_accounts')
      .upsert({
        team_id: teamId,
        merchant_id: merchantId,
        secret_ciphertext: await encryptSecret(secretKey),
        secret_hint: secretKey.slice(-4),
        environment,
        verified_at: new Date().toISOString(),
        updated_by: auth.identity.user.id,
        updated_at: new Date().toISOString(),
      })
    if (error) throw new Error(error.message)
    return NextResponse.json({ ok: true })
  } catch (error) {
    return routeError('equipos/yappy', error, 'No se pudo conectar Yappy.')
  }
}

// Desconecta Yappy: borra las credenciales guardadas.
export async function DELETE(request: Request) {
  try {
    const body = await readJson<{ teamId?: string }>(request)
    if (!body) return invalidBody()
    const teamId = body.teamId ?? ''
    const auth = await authorize(request, teamId)
    if ('error' in auth) return auth.error
    const { error } = await adminClient().from('team_yappy_accounts').delete().eq('team_id', teamId)
    if (error) throw new Error(error.message)
    return NextResponse.json({ ok: true })
  } catch (error) {
    return routeError('equipos/yappy: desconectar', error, 'No se pudo desconectar Yappy.')
  }
}
