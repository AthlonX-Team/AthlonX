import { NextResponse } from 'next/server'
import { adminClient } from '../../../../../lib/server/paguelofacil'
import { platformYappy, platformYappySecret } from '../../../../../lib/server/platform-yappy'
import { validYappyHash } from '../../../../../lib/server/yappy'

export const dynamic = 'force-dynamic'

// Aviso de pago de Yappy para los planes (IPN): GET con orderId, status, domain y hash.
// Sin firma válida no se aprueba nada.
export async function GET(request: Request) {
  const url = new URL(request.url)
  const orderId = url.searchParams.get('orderId') ?? ''
  const status = url.searchParams.get('status') ?? ''
  const domain = url.searchParams.get('domain') ?? ''
  const hash = url.searchParams.get('hash') ?? url.searchParams.get('Hash') ?? ''
  if (!/^[A-Z0-9]{1,15}$/.test(orderId) || !['E', 'R', 'C', 'X'].includes(status) || !hash) {
    return NextResponse.json({ success: false }, { status: 400 })
  }
  try {
    const yappy = await platformYappy()
    if (!yappy) return NextResponse.json({ success: false }, { status: 404 })
    const secret = await platformYappySecret(yappy.secretCiphertext)
    if (!(await validYappyHash(secret, orderId, status, domain, hash))) {
      console.error('Yappy planes IPN: firma inválida', orderId)
      return NextResponse.json({ success: false }, { status: 401 })
    }
    const { data, error } = await adminClient().rpc('platform_yappy_complete', { p_order: orderId, p_status: status })
    if (error) throw new Error(error.message)
    return NextResponse.json({ success: true, result: data })
  } catch (error) {
    console.error('Yappy planes IPN:', (error as Error).message)
    return NextResponse.json({ success: false }, { status: 500 })
  }
}
