import { NextResponse } from 'next/server'
import { caller } from '../../../../lib/server/caller'
import { adminClient, createPaguelofacilLink, paymentReturnUrl, type PaymentAccountType } from '../../../../lib/server/paguelofacil'
import { invalidBody, readJson, routeError } from '../../../../lib/server/route-errors'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  try {
    const identity = await caller(request)
    if (!identity) return NextResponse.json({ error: 'Inicia sesión para comprar un plan.' }, { status: 401 })
    const body = await readJson<{ accountType?: PaymentAccountType; accountId?: string; planCode?: string; promoCode?: string }>(request)
    if (!body) return invalidBody()
    if (!body.accountType || !body.accountId || !body.planCode) return NextResponse.json({ error: 'Faltan datos del plan.' }, { status: 400 })
    // PagueloFacil necesita la dirección de la persona que paga: sin ella no se crea el cobro.
    const { data: profile } = await identity.client
      .from('profiles')
      .select('address, address_country, address_province, address_city')
      .eq('id', identity.user.id)
      .maybeSingle()
    const direccionCompleta = [profile?.address, profile?.address_country, profile?.address_province, profile?.address_city].every((valor) => !!valor?.trim())
    if (!direccionCompleta) {
      const error = 'Completa tu dirección (país, provincia, ciudad y dirección) en Información personal antes de comprar un plan.'
      return NextResponse.json({ code: 'direccion_requerida', error }, { status: 400 })
    }

    const { data: intent, error } = await identity.client.rpc('platform_prepare_payment_intent', {
      p_account_type: body.accountType,
      p_account_id: body.accountId,
      p_plan_code: body.planCode,
      p_promo_code: body.promoCode ?? null,
      // Sin recurrencia: PagueloFacil solo la habilita con PCI DSS. Cada mes se paga un enlace nuevo.
      p_auto_renew: false,
    })
    if (error) return NextResponse.json({ error: error.message }, { status: 400 })
    const prepared = intent as { id: string; reference: string; amount: number }
    const returnUrl = `${paymentReturnUrl(request)}?order=${encodeURIComponent(prepared.reference)}`
    try {
      const link = await createPaguelofacilLink({
        amount: Number(prepared.amount),
        description: `AthlonX | Plan ${body.planCode} | Ref:${prepared.reference}`,
        reference: prepared.reference,
        returnUrl,
      })
      const admin = adminClient()
      const { error: saveError } = await admin.rpc('platform_mark_payment_link', {
        p_intent_id: prepared.id,
        p_link_code: link.code,
        p_checkout_url: link.url,
      })
      if (saveError) throw new Error(saveError.message)
      return NextResponse.json({ reference: prepared.reference, url: link.url })
    } catch (error) {
      const admin = adminClient()
      await admin.rpc('platform_fail_payment_intent', { p_intent_id: prepared.id, p_reason: error instanceof Error ? error.message : 'Error creando el checkout.' })
      throw error
    }
  } catch (error) {
    return routeError('pagos/crear', error, 'No se pudo crear el pago.')
  }
}
