import { NextResponse } from 'next/server'
import { caller } from '../../../../../lib/server/caller'
import { adminClient } from '../../../../../lib/server/paguelofacil'
import { newYappyOrderId, platformYappy } from '../../../../../lib/server/platform-yappy'
import { createYappyOrder, yappyDomain, yappyHosts } from '../../../../../lib/server/yappy'

export const dynamic = 'force-dynamic'

// Crea el cobro de un plan con Yappy: la orden queda a nombre de AthlonX y el pago se aprueba con el IPN de Yappy.
export async function POST(request: Request) {
  try {
    const identity = await caller(request)
    if (!identity) return NextResponse.json({ error: 'Inicia sesión para comprar un plan.' }, { status: 401 })
    const body = (await request.json()) as { accountType?: string; accountId?: string; planCode?: string; phone?: string }
    if (!body.accountType || !body.accountId || !body.planCode) return NextResponse.json({ error: 'Faltan datos del plan.' }, { status: 400 })
    if (!/^6\d{7}$/.test(body.phone ?? '')) return NextResponse.json({ error: 'Escribe tu número de Yappy: 8 dígitos, empieza con 6.' }, { status: 400 })

    // Igual que con la tarjeta: sin dirección completa no se crea la compra (hace falta para la factura).
    const { data: profile } = await identity.client.from('profiles').select('address, address_country, address_province, address_city').eq('id', identity.user.id).maybeSingle()
    const direccionCompleta = [profile?.address, profile?.address_country, profile?.address_province, profile?.address_city].every((valor) => !!valor?.trim())
    if (!direccionCompleta) {
      return NextResponse.json({ code: 'direccion_requerida', error: 'Completa tu dirección en Información personal antes de comprar un plan.' }, { status: 400 })
    }

    const yappy = await platformYappy()
    if (!yappy) return NextResponse.json({ error: 'El cobro con Yappy todavía no está configurado. Vuelve a intentarlo más tarde.' }, { status: 503 })

    const { data: intent, error } = await identity.client.rpc('platform_prepare_payment_intent', {
      p_account_type: body.accountType,
      p_account_id: body.accountId,
      p_plan_code: body.planCode,
      p_promo_code: null,
      p_auto_renew: false,
    })
    if (error) return NextResponse.json({ error: error.message }, { status: 400 })
    const prepared = intent as { id: string; reference: string; amount: number }

    const admin = adminClient()
    const orderId = newYappyOrderId()
    const { error: saveError } = await admin.from('payment_intents').update({ link_code: orderId, updated_at: new Date().toISOString() }).eq('id', prepared.id)
    if (saveError) return NextResponse.json({ error: saveError.message }, { status: 500 })

    try {
      const order = await createYappyOrder({
        merchantId: yappy.merchantId,
        environment: yappy.environment,
        orderId,
        amount: Number(prepared.amount),
        phone: body.phone!,
        ipnUrl: `${yappyDomain()}/api/pagos/yappy/ipn`,
      })
      return NextResponse.json({ orderId, ...order, cdn: yappyHosts[yappy.environment].cdn, environment: yappy.environment, amount: Number(prepared.amount) })
    } catch (err) {
      await admin.rpc('platform_fail_payment_intent', { p_intent_id: prepared.id, p_reason: (err as Error).message })
      return NextResponse.json({ error: (err as Error).message }, { status: 502 })
    }
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'No se pudo crear el cobro.' }, { status: 500 })
  }
}
