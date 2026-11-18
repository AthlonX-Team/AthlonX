// Worker propio sobre el de OpenNext: agrega la tarea diaria (cron de Cloudflare) de avisos de renovación.
// Está fuera de tsconfig porque importa .open-next/worker.js, que solo existe después de `opennextjs-cloudflare build`.
import { default as handler } from './.open-next/worker.js'
import { runBillingDaily } from './lib/server/billing'

type Context = { waitUntil: (promise: Promise<unknown>) => void }

const worker = {
  fetch: handler.fetch,
  async scheduled(_event: unknown, _env: unknown, ctx: Context) {
    ctx.waitUntil(runBillingDaily().catch((error: Error) => console.error(error.message)))
  },
}

export default worker

export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from './.open-next/worker.js'
