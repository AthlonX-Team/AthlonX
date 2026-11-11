// Enlaces de Cloudflare declarados en wrangler.jsonc.
// El tipado de los buckets vive en lib/server/r2.ts: el proyecto no usa @cloudflare/workers-types.
import type { R2Like } from './lib/server/r2'

declare global {
  interface CloudflareEnv {
    R2_PUBLIC: R2Like
    R2_PRIVATE: R2Like
    R2_CATALOG: R2Like
  }
}

export {}
