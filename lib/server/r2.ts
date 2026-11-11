import { getCloudflareContext } from '@opennextjs/cloudflare'

// Dominio público del bucket de imágenes. R2 no cobra el tráfico de salida.
export const R2_PUBLIC_URL = 'https://pub-4bdc14a1e112473eabc02749ef3e8131.r2.dev'

export type BucketKind = 'public' | 'private' | 'catalog'

// Tipado mínimo de un bucket de R2: el proyecto no trae @cloudflare/workers-types.
export type R2Like = {
  get(key: string): Promise<{ body: ReadableStream; size: number; httpMetadata?: { contentType?: string } } | null>
  put(key: string, value: ArrayBuffer | Uint8Array, options?: { httpMetadata?: { contentType?: string; cacheControl?: string } }): Promise<unknown>
  delete(key: string): Promise<void>
}

const bindings: Record<BucketKind, string> = {
  public: 'R2_PUBLIC',
  private: 'R2_PRIVATE',
  catalog: 'R2_CATALOG',
}

export async function getBucket(kind: BucketKind): Promise<R2Like> {
  const { env } = await getCloudflareContext({ async: true })
  const bucket = (env as unknown as Record<string, R2Like | undefined>)[bindings[kind]]
  if (!bucket) throw new Error('El almacenamiento de archivos no está disponible.')
  return bucket
}

// Una ruta válida: sin subir de directorio, sin barra inicial y sin caracteres raros.
export function rutaSegura(ruta: string) {
  if (!ruta || ruta.length > 512) return false
  if (ruta.startsWith('/') || ruta.includes('..') || ruta.includes('//')) return false
  return /^[A-Za-z0-9._/-]+$/.test(ruta)
}
