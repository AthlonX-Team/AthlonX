import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare'

// Hace que los enlaces de Cloudflare (los buckets de R2) existan también con `next dev`.
initOpenNextCloudflareForDev()

/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    // /dashboard ya no existe: la entrada al panel es /busqueda.
    return [{ source: '/dashboard', destination: '/busqueda', permanent: false }]
  },
}

export default nextConfig
