import { decryptSecret, encryptSecret } from './secret-box'
import { adminClient } from './paguelofacil'
import type { YappyEnvironment } from './yappy'

// Yappy Comercial de AthlonX: los planes se cobran aquí (el dinero entra directo a AthlonX).
export async function platformYappy() {
  const { data, error } = await adminClient().from('platform_yappy_account').select('merchant_id, environment, secret_ciphertext').eq('id', 1).maybeSingle()
  if (error) throw new Error(error.message)
  if (!data) return null
  return { merchantId: data.merchant_id as string, environment: data.environment as YappyEnvironment, secretCiphertext: data.secret_ciphertext as string }
}

export async function platformYappySecret(ciphertext: string) {
  return decryptSecret(ciphertext)
}

export async function encryptPlatformYappySecret(secret: string) {
  return encryptSecret(secret)
}

// Código de orden: alfanumérico en mayúsculas, máximo 15 caracteres (requisito de Yappy).
export function newYappyOrderId() {
  const random = Array.from(crypto.getRandomValues(new Uint8Array(12)), (byte) => (byte % 36).toString(36)).join('')
  return ('AX' + random).toUpperCase().slice(0, 15)
}
