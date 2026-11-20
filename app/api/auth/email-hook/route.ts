import { NextResponse } from 'next/server'
import { authEmail, type AuthEmailAction } from '../../../../lib/server/auth-emails'
import { sendEmail } from '../../../../lib/server/billing'

export const dynamic = 'force-dynamic'

type HookPayload = {
  user: { email?: string; new_email?: string }
  email_data: {
    token: string
    token_hash: string
    redirect_to: string
    email_action_type: AuthEmailAction
    site_url: string
    token_new?: string
    token_hash_new?: string
  }
}

function fail(status: number, message: string) {
  return NextResponse.json({ error: { http_code: status, message } }, { status })
}

// Clave del secreto "v1,whsec_<base64>". Acepta espacios o saltos de línea al pegarlo, comillas,
// base64url (- y _) y relleno faltante.
function secretKey(secret: string) {
  const raw = secret.trim().replace(/^["']|["']$/g, '').replace(/^.*whsec_/, '').replace(/\s+/g, '')
  const normalized = raw.replace(/-/g, '+').replace(/_/g, '/')
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4)
  return Uint8Array.from(atob(padded), (char) => char.charCodeAt(0))
}

// Firma de Standard Webhooks: HMAC-SHA256 de "id.timestamp.cuerpo" con el secreto (v1,whsec_<base64>).
async function validSignature(request: Request, body: string) {
  const secret = process.env.SEND_EMAIL_HOOK_SECRET
  const id = request.headers.get('webhook-id')
  const timestamp = request.headers.get('webhook-timestamp')
  const signatures = request.headers.get('webhook-signature')
  if (!secret || !id || !timestamp || !signatures) return false
  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > 5 * 60) return false
  let keyBytes: Uint8Array
  try {
    keyBytes = secretKey(secret)
  } catch {
    console.error('Correo de cuenta: SEND_EMAIL_HOOK_SECRET no tiene el formato v1,whsec_<base64>.')
    return false
  }
  const key = await crypto.subtle.importKey('raw', keyBytes, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const signed = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${id}.${timestamp}.${body}`))
  const expected = btoa(String.fromCharCode(...new Uint8Array(signed)))
  return signatures.split(' ').some((part) => part.split(',')[1] === expected)
}

// Supabase Auth llama aquí en vez de enviar sus correos (Authentication → Auth Hooks → Send Email).
// Cada correo lleva el enlace de verificación de Supabase, que después redirige a AthlonX.
export async function POST(request: Request) {
  const body = await request.text()
  if (!(await validSignature(request, body))) return fail(401, 'Firma inválida.')
  let payload: HookPayload
  try {
    payload = JSON.parse(body) as HookPayload
  } catch {
    return fail(400, 'Cuerpo inválido.')
  }
  const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').replace(/\/$/, '')
  const { user, email_data: data } = payload
  const link = (hash: string) =>
    `${supabaseUrl}/auth/v1/verify?token=${encodeURIComponent(hash)}&type=${encodeURIComponent(data.email_action_type)}&redirect_to=${encodeURIComponent(data.redirect_to || data.site_url)}`
  const from = process.env.RESEND_AUTH_FROM || 'AthlonX <cuenta@athlonx.world>'

  try {
    if (data.email_action_type === 'email_change' && user.new_email) {
      // Cambio de correo seguro: según Supabase, token_hash_new va al correo actual y token_hash al nuevo.
      if (data.token_hash_new && user.email) await sendEmail(user.email, authEmail('email_change', link(data.token_hash_new), data.token), from)
      await sendEmail(user.new_email, authEmail('email_change', link(data.token_hash), data.token_new ?? data.token, true), from)
    } else {
      const to = user.email
      if (!to) return fail(400, 'La cuenta no tiene correo.')
      await sendEmail(to, authEmail(data.email_action_type, link(data.token_hash), data.token), from)
    }
  } catch (error) {
    console.error('Correo de cuenta:', (error as Error).message)
    return fail(500, 'No se pudo enviar el correo.')
  }
  return NextResponse.json({})
}
