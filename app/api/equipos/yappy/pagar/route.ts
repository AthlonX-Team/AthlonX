import { NextResponse } from 'next/server'
import { caller } from '../../../../../lib/server/caller'
import { adminClient } from '../../../../../lib/server/paguelofacil'
import { createYappyOrder, type YappyEnvironment } from '../../../../../lib/server/yappy'
import { invalidBody, logRouteError, readJson, routeError } from '../../../../../lib/server/route-errors'

export const dynamic = 'force-dynamic'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// Número de orden para Yappy: alfanumérico, máximo 15 caracteres.
function newOrderId() {
  const bytes = crypto.getRandomValues(new Uint8Array(10))
  return ('AX' + Array.from(bytes, (byte) => byte.toString(36).toUpperCase()).join('')).replace(/[^A-Z0-9]/g, '').slice(0, 15)
}

// El jugador inicia el pago de su cuota: AthlonX crea la orden en el Yappy Comercial de su equipo.
// El dinero va directo al equipo; Yappy avisa el resultado a /api/equipos/yappy/ipn.
export async function POST(request: Request) {
  try {
    const identity = await caller(request)
    if (!identity) return NextResponse.json({ error: 'Inicia sesión.' }, { status: 401 })
    const body = await readJson<{ teamId?: string; phone?: string }>(request)
    if (!body) return invalidBody()
    const teamId = body.teamId ?? ''
    const phone = (body.phone ?? '').replace(/\D/g, '')
    if (!UUID.test(teamId)) return NextResponse.json({ error: 'Equipo no válido.' }, { status: 400 })
    if (!/^6\d{7}$/.test(phone)) return NextResponse.json({ error: 'Escribe tu número de Yappy: 8 dígitos, empieza con 6.' }, { status: 400 })

    const { data: quote, error: quoteError } = await identity.client.rpc('team_yappy_fee_quote', { p_team: teamId })
    if (quoteError) return NextResponse.json({ error: quoteError.message }, { status: 400 })
    const due = quote as { due: boolean; month?: string; amount?: number; connected?: boolean }
    if (!due.due || !due.month || !due.amount) return NextResponse.json({ error: 'No tienes cuotas pendientes.' }, { status: 400 })
    if (!due.connected) return NextResponse.json({ error: 'Tu equipo todavía no conectó Yappy.' }, { status: 400 })
    const { data: plan } = await identity.client.rpc('platform_account_plan', { p_account_type: 'equipo', p_account_id: teamId })
    if ((plan as { feature_flags?: Record<string, boolean> } | null)?.feature_flags?.cobros_yappy !== true) {
      return NextResponse.json({ error: 'Tu equipo no tiene activos los cobros con Yappy.' }, { status: 403 })
    }

    const admin = adminClient()
    const { data: account, error: accountError } = await admin.from('team_yappy_accounts').select('merchant_id, environment').eq('team_id', teamId).single()
    if (accountError || !account) return NextResponse.json({ error: 'Tu equipo todavía no conectó Yappy.' }, { status: 400 })
    const environment = account.environment as YappyEnvironment

    const orderId = newOrderId()
    const { error: insertError } = await admin.from('team_yappy_orders').insert({
      order_id: orderId,
      team_id: teamId,
      user_id: identity.user.id,
      month: due.month,
      amount: Number(due.amount),
      environment,
    })
    if (insertError) throw new Error(insertError.message)

    const base = (process.env.APP_URL || 'https://athlonx.world').replace(/\/$/, '')
    let payment: Awaited<ReturnType<typeof createYappyOrder>>
    try {
      payment = await createYappyOrder({
        merchantId: account.merchant_id,
        environment,
        orderId,
        amount: Number(due.amount),
        phone,
        ipnUrl: `${base}/api/equipos/yappy/ipn`,
      })
    } catch (err) {
      // Yappy no creó la orden: se cancela para que no quede pendiente para siempre.
      await admin.from('team_yappy_orders').update({ status: 'cancelado', updated_at: new Date().toISOString() }).eq('order_id', orderId)
      return routeError('equipos/yappy/pagar: Yappy', err, 'Yappy no pudo iniciar el pago.', 502)
    }
    const { error: saveError } = await admin.from('team_yappy_orders').update({ transaction_id: payment.transactionId, updated_at: new Date().toISOString() }).eq('order_id', orderId)
    if (saveError) logRouteError('equipos/yappy/pagar: transacción', saveError)
    return NextResponse.json({ orderId, ...payment })
  } catch (error) {
    return routeError('equipos/yappy/pagar', error, 'No se pudo iniciar el pago.')
  }
}
