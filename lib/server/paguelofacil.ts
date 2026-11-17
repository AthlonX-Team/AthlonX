import { createClient, type SupabaseClient } from '@supabase/supabase-js'

export type PaymentAccountType = 'persona' | 'equipo' | 'organizacion'

export function adminClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('Falta la configuración secreta de Supabase en el servidor.')
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
}

export function paguelofacilConfig() {
  const sandbox = process.env.PAGUELOFACIL_ENV !== 'production'
  const cclw = process.env.PAGUELOFACIL_CCLW
  const accessToken = process.env.PAGUELOFACIL_ACCESS_TOKEN
  if (!cclw || !accessToken) throw new Error('Falta la configuración secreta de PagueloFacil en el servidor.')
  return {
    cclw,
    accessToken,
    sandbox,
    endpoint: `${sandbox ? 'https://sandbox.paguelofacil.com' : 'https://secure.paguelofacil.com'}/LinkDeamon.cfm`,
  }
}

export function hex(value: string) {
  return Buffer.from(value, 'utf8').toString('hex')
}

export function paymentReturnUrl(request: Request) {
  const configured = process.env.PAGUELOFACIL_RETURN_URL
  return configured || `${new URL(request.url).origin}/pago/resultado`
}

export async function createPaguelofacilLink(input: { amount: number; description: string; reference: string; returnUrl: string }) {
  const config = paguelofacilConfig()
  const body = new URLSearchParams({
    CCLW: config.cclw,
    CMTN: input.amount.toFixed(2),
    CDSC: input.description.slice(0, 150),
    RETURN_URL: hex(input.returnUrl),
    PARM_1: input.reference,
    EXPIRES_IN: process.env.PAGUELOFACIL_LINK_EXPIRES_IN || '3600',
    CARD_TYPE: 'CARD',
  })
  const response = await fetch(config.endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body,
  })
  const text = await response.text()
  let payload: unknown
  try {
    payload = JSON.parse(text)
  } catch {
    throw new Error('PagueloFacil devolvió una respuesta inválida.')
  }
  const data = payload as { success?: boolean; message?: string; data?: { url?: string; code?: string } }
  if (!response.ok || !data.success || !data.data?.url || !data.data.code) {
    throw new Error(data.message || `PagueloFacil rechazó la solicitud (${response.status}).`)
  }
  return { url: data.data.url, code: data.data.code }
}

export async function verifyPaguelofacilTransaction(codOper: string) {
  const config = paguelofacilConfig()
  const base = config.sandbox ? 'https://sandbox.paguelofacil.com' : 'https://admin.paguelofacil.com'
  const url = `${base}/PFManagementServices/api/v1/MerchantTransactions?filter=${encodeURIComponent(`codOper::${codOper}`)}`
  const response = await fetch(url, { headers: { Authorization: `Bearer ${config.accessToken}`, Accept: 'application/json' } })
  const text = await response.text()
  let payload: unknown
  try {
    payload = JSON.parse(text)
  } catch {
    throw new Error('PagueloFacil devolvió una respuesta inválida al verificar la transacción.')
  }
  if (!response.ok) throw new Error(`PagueloFacil no pudo verificar la transacción (${response.status}).`)
  return payload
}
