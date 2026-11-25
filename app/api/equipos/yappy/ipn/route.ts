import { NextResponse } from 'next/server'
import { sendEmail } from '../../../../../lib/server/billing'
import { feePaidEmail } from '../../../../../lib/server/fee-emails'
import { adminClient } from '../../../../../lib/server/paguelofacil'
import { decryptSecret } from '../../../../../lib/server/secret-box'
import { validYappyHash } from '../../../../../lib/server/yappy'

export const dynamic = 'force-dynamic'

// Aviso de pago instantáneo (IPN) de Yappy: GET con orderId, status, domain y hash.
// La firma se verifica con la clave secreta del equipo dueño de la orden; sin firma válida no se marca nada.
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
    const admin = adminClient()
    const { data: order } = await admin.from('team_yappy_orders').select('team_id, user_id, month, amount').eq('order_id', orderId).single()
    if (!order) return NextResponse.json({ success: false }, { status: 404 })
    const { data: account } = await admin.from('team_yappy_accounts').select('secret_ciphertext').eq('team_id', order.team_id).single()
    if (!account) return NextResponse.json({ success: false }, { status: 404 })
    const secret = await decryptSecret(account.secret_ciphertext)
    if (!(await validYappyHash(secret, orderId, status, domain, hash))) {
      console.error('Yappy IPN: firma inválida', orderId)
      return NextResponse.json({ success: false }, { status: 401 })
    }
    const { data: result, error } = await admin.rpc('team_yappy_complete_order', { p_order: orderId, p_status: status })
    if (error) throw new Error(error.message)
    const outcome = result as { processed?: boolean; status?: string }
    if (outcome.processed && outcome.status === 'pagado') {
      const [{ data: user }, { data: team }] = await Promise.all([
        admin.auth.admin.getUserById(order.user_id),
        admin.from('teams').select('name').eq('id', order.team_id).single(),
      ])
      const email = user.user?.email
      if (email) {
        await sendEmail(email, feePaidEmail({ teamName: team?.name ?? 'tu equipo', month: order.month, amount: Number(order.amount), orderId }), process.env.RESEND_AUTH_FROM || 'AthlonX <cuenta@athlonx.world>').catch((err: Error) =>
          console.error('Yappy IPN: correo', err.message)
        )
      }
    }
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Yappy IPN:', (error as Error).message)
    return NextResponse.json({ success: false }, { status: 500 })
  }
}
