// Cifrado de secretos de terceros (por ejemplo, la clave del Botón de Pago Yappy de cada equipo) antes de guardarlos.
// AES-GCM con una clave derivada (SHA-256) del secreto PAYMENTS_ENCRYPTION_KEY de Cloudflare. Formato: base64(iv).base64(datos).

async function key() {
  const raw = process.env.PAYMENTS_ENCRYPTION_KEY
  if (!raw || raw.length < 32) throw new Error('Falta PAYMENTS_ENCRYPTION_KEY en el servidor.')
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw))
  return crypto.subtle.importKey('raw', digest, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt'])
}

const toBase64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes))
const fromBase64 = (value: string) => Uint8Array.from(atob(value), (char) => char.charCodeAt(0))

export async function encryptSecret(plain: string) {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(), new TextEncoder().encode(plain))
  return `${toBase64(iv)}.${toBase64(new Uint8Array(data))}`
}

export async function decryptSecret(box: string) {
  const [iv, data] = box.split('.')
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromBase64(iv) }, await key(), fromBase64(data))
  return new TextDecoder().decode(plain)
}
