// Botón de Pago Yappy (nueva integración). Documentación: yappy.com.pa/comercial/desarrolladores/boton-de-pago-yappy-nueva-integracion/
// Cada equipo usa sus propias credenciales de Yappy Comercial: el dinero va directo al equipo.

export type YappyEnvironment = 'produccion' | 'pruebas'

export const yappyHosts: Record<YappyEnvironment, { api: string; cdn: string }> = {
  produccion: { api: 'https://apipagosbg.bgeneral.cloud', cdn: 'https://bt-cdn.yappy.cloud/v1/cdn/web-component-btn-yappy.js' },
  pruebas: { api: 'https://api-comecom-uat.yappycloud.com', cdn: 'https://bt-cdn-uat.yappycloud.com/v1/cdn/web-component-btn-yappy.js' },
}

// Dominio que cada equipo registra al crear su botón en Yappy Comercial.
export function yappyDomain() {
  return (process.env.YAPPY_DOMAIN || 'https://athlonx.world').replace(/\/$/, '')
}

// La clave secreta que entrega Yappy es base64 de "clave.otro"; la firma de los avisos usa la primera parte.
export function yappySigningKey(secret: string) {
  const decoded = atob(secret.trim())
  const first = decoded.split('.')[0]
  if (!first) throw new Error('La clave secreta no tiene el formato de Yappy.')
  return first
}

type YappyResponse = { status?: { code?: string; description?: string }; body?: { token?: string; epochTime?: number } }

// Paso 1 de Yappy: valida el comercio y devuelve el token de la sesión. Sirve también para comprobar credenciales.
export async function validateYappyMerchant(merchantId: string, environment: YappyEnvironment) {
  const response = await fetch(`${yappyHosts[environment].api}/payments/validate/merchant`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ merchantId, urlDomain: yappyDomain() }),
  })
  const data = (await response.json().catch(() => ({}))) as YappyResponse
  const token = data.body?.token
  if (!response.ok || !token) {
    const detail = data.status?.description || `Yappy respondió ${response.status}`
    throw new Error(`Yappy no validó el comercio: ${detail.replace(/\.$/, '')}.`)
  }
  return { token, epochTime: data.body?.epochTime ?? null }
}

type OrderResponse = { status?: { code?: string; description?: string }; body?: { transactionId?: string; token?: string; documentName?: string } }

// Paso 2 de Yappy: crea la orden de cobro a nombre del comercio del equipo.
export async function createYappyOrder(input: {
  merchantId: string
  environment: YappyEnvironment
  orderId: string
  amount: number
  phone: string
  ipnUrl: string
}) {
  const { token, epochTime } = await validateYappyMerchant(input.merchantId, input.environment)
  const total = input.amount.toFixed(2)
  const response = await fetch(`${yappyHosts[input.environment].api}/payments/payment-wc`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: token },
    body: JSON.stringify({
      merchantId: input.merchantId,
      orderId: input.orderId,
      domain: yappyDomain(),
      paymentDate: epochTime ?? Date.now(),
      aliasYappy: input.phone,
      ipnUrl: input.ipnUrl,
      discount: '0.00',
      taxes: '0.00',
      subtotal: total,
      total,
    }),
  })
  const data = (await response.json().catch(() => ({}))) as OrderResponse
  const body = data.body
  if (!response.ok || !body?.transactionId || !body.token || !body.documentName) {
    const detail = (data.status?.description || `Yappy respondió ${response.status}`).replace(/\.$/, '')
    throw new Error(`Yappy no creó el cobro: ${detail}.`)
  }
  return { transactionId: body.transactionId, token: body.token, documentName: body.documentName }
}

// Firma del aviso de pago (IPN): HMAC-SHA256 en hexadecimal de orderId + status + domain con la clave del comercio.
export async function validYappyHash(secret: string, orderId: string, status: string, domain: string, hash: string) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(yappySigningKey(secret)), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const signed = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(orderId + status + domain)))
  const expected = Array.from(signed, (byte) => byte.toString(16).padStart(2, '0')).join('')
  if (expected.length !== hash.length) return false
  let diff = 0
  for (let i = 0; i < expected.length; i += 1) diff |= expected.charCodeAt(i) ^ hash.toLowerCase().charCodeAt(i)
  return diff === 0
}
