import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare'

// Hace que los enlaces de Cloudflare (los buckets de R2) existan también con `next dev`.
initOpenNextCloudflareForDev()

/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    // /dashboard ya no existe: la entrada al panel es /busqueda.
    // Formaciones y Anuncios están ocultas por ahora (ver hiddenNavigationHrefs en dashboard-sidebar/utils.ts).
    return [
      { source: '/dashboard', destination: '/busqueda', permanent: false },
      { source: '/formaciones', destination: '/busqueda', permanent: false },
      { source: '/anuncios', destination: '/busqueda', permanent: false },
      // Participantes: oculta (Edwin, 2026-11-26); las personas están en Organización y en el perfil de cada equipo.
      { source: '/participantes', destination: '/busqueda', permanent: false },
    ]
  },
}

export default nextConfig
