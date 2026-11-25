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
