import type { SupabaseClient } from '@supabase/supabase-js'
import { billingEmail, type BillingNotice } from './billing-emails'
import { adminClient } from './paguelofacil'

// Renovación mensual sin cobro automático: la base agenda los avisos y aquí se envían con Resend.

// Envía un correo con Resend. `from` debe ser de un dominio verificado en Resend (athlonx.world).
export async function sendEmail(to: string, email: { subject: string; html: string; text: string }, from = process.env.RESEND_FROM || 'AthlonX <pagos@athlonx.world>') {
  const key = process.env.RESEND_API_KEY
  if (!key) throw new Error('Falta RESEND_API_KEY en el servidor.')
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: [to], ...email }),
  })
  if (!response.ok) throw new Error(`Resend respondió ${response.status}: ${(await response.text()).slice(0, 300)}`)
}

// Envía los avisos pendientes. Cada aviso se intenta hasta 5 veces; el error queda guardado en billing_notices.
export async function sendPendingNotices(admin: SupabaseClient = adminClient()) {
  if (!process.env.RESEND_API_KEY) {
    console.error('Avisos de pago: falta RESEND_API_KEY; quedan pendientes.')
    return { sent: 0, failed: 0 }
  }
  const { data, error } = await admin.rpc('platform_billing_take_notices', { p_limit: 50 })
  if (error) throw new Error(error.message)
  let sent = 0
  let failed = 0
  for (const notice of (data ?? []) as BillingNotice[]) {
    let failure: string | null = null
    try {
      if (!notice.email) throw new Error('La cuenta no tiene correo.')
      await sendEmail(notice.email, billingEmail(notice))
    } catch (err) {
      failure = (err as Error).message
    }
    const { error: markError } = await admin.rpc('platform_billing_mark_notice', { p_id: notice.id, p_error: failure })
    if (markError) console.error('Avisos de pago: no se pudo marcar el aviso', notice.id, markError.message)
    if (failure) {
      failed += 1
      console.error('Avisos de pago: falló el envío', notice.id, failure)
    } else sent += 1
  }
  return { sent, failed }
}

// Tarea diaria (cron de Cloudflare): agenda los avisos del día y los envía.
export async function runBillingDaily() {
  const admin = adminClient()
  const { data, error } = await admin.rpc('platform_billing_daily')
  if (error) throw new Error(`Avisos de pago: ${error.message}`)
  const result = await sendPendingNotices(admin)
  console.log('Avisos de pago:', { agendados: data, ...result })
  return result
}
