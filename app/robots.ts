import type { MetadataRoute } from 'next'

// Permite rastrear las páginas públicas y el mapa del sitio. El panel se deja fuera porque requiere inicio de sesión.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/api/', '/panel-admin', '/mi-perfil'] },
    sitemap: 'https://athlonx.world/sitemap.xml',
  }
}
