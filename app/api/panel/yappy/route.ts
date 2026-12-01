import { NextResponse } from 'next/server'
import { caller } from '../../../../lib/server/caller'
import { adminClient } from '../../../../lib/server/paguelofacil'
import { encryptPlatformYappySecret } from '../../../../lib/server/platform-yappy'
import { invalidBody, readJson, routeError } from '../../../../lib/server/route-errors'
import { validateYappyMerchant, yappySigningKey, type YappyEnvironment } from '../../../../lib/server/yappy'

export const dynamic = 'force-dynamic'

// Configura el Yappy Comercial de AthlonX. Solo quien tiene el permiso "ingresos" del panel.
export async function POST(request: Request) {
  try {
    const identity = await caller(request)
    if (!identity) return NextResponse.json({ error: 'Inicia sesión.' }, { status: 401 })
    const { data: allowed } = await identity.client.rpc('platform_can_manage_yappy')
    if (!allowed) return NextResponse.json({ error: 'No tienes permiso para configurar Yappy.' }, { status: 403 })

    const body = await readJson<{ merchantId?: string; environment?: YappyEnvironment; secret?: string }>(request)
    if (!body) return invalidBody()
    const merchantId = (body.merchantId ?? '').trim()
    const environment = body.environment
    const secret = (body.secret ?? '').trim()
    if (!merchantId || (environment !== 'produccion' && environment !== 'pruebas')) {
      return NextResponse.json({ error: 'Escribe el ID del comercio y elige el ambiente.' }, { status: 400 })
    }
    // La clave secreta solo se pide al guardar por primera vez o al cambiarla.
    const admin = adminClient()
    const { data: current } = await admin.from('platform_yappy_account').select('secret_ciphertext, secret_hint').eq('id', 1).maybeSingle()
    let ciphertext = current?.secret_ciphertext as string | undefined
    let hint = current?.secret_hint as string | undefined
    if (secret) {
      try {
        yappySigningKey(secret)
      } catch {
        return NextResponse.json({ error: 'La clave secreta no tiene el formato de Yappy.' }, { status: 400 })
      }
      ciphertext = await encryptPlatformYappySecret(secret)
      // Sin pistas de la clave: ni sus últimos caracteres se guardan ni se muestran.
      hint = undefined
    }
    if (!ciphertext) return NextResponse.json({ error: 'Pega la clave secreta de Yappy.' }, { status: 400 })

    // Comprueba el comercio con Yappy antes de guardar. Si Yappy no lo acepta, es un dato mal escrito (400).
    try {
      await validateYappyMerchant(merchantId, environment)
    } catch (invalid) {
      return routeError('panel/yappy: comercio', invalid, 'Yappy no validó el comercio.', 400)
    }

    const { error } = await admin.from('platform_yappy_account').upsert({
      id: 1,
      merchant_id: merchantId,
      environment,
      secret_ciphertext: ciphertext,
      secret_hint: hint ?? null,
      updated_at: new Date().toISOString(),
      updated_by: identity.user.id,
    })
    if (error) return routeError('panel/yappy: guardar', error, 'No se pudo guardar.')
    return NextResponse.json({ ok: true })
  } catch (error) {
    return routeError('panel/yappy', error, 'No se pudo guardar.')
  }
}
