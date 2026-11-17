import { NextResponse } from 'next/server'
import { caller } from '../../../../lib/server/caller'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const identity = await caller(request)
  if (!identity) return NextResponse.json({ error: 'Inicia sesión para consultar el pago.' }, { status: 401 })
  const reference = new URL(request.url).searchParams.get('order')
  if (!reference) return NextResponse.json({ error: 'Falta la referencia de la orden.' }, { status: 400 })
  const { data, error } = await identity.client.rpc('platform_payment_intent_status', { p_reference: reference })
  if (error) return NextResponse.json({ error: error.message }, { status: 404 })
  return NextResponse.json(data)
}
