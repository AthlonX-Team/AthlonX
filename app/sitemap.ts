import type { MetadataRoute } from 'next'

// Páginas públicas que Google debe rastrear. Las del panel (requieren inicio de sesión) no van aquí.
const BASE_URL = 'https://athlonx.world'
const PUBLIC_PAGES = ['', '/planes', '/novedades', '/contactanos', '/terminos', '/privacidad', '/tests-fisicos']

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PAGES.map((path) => ({
    url: `${BASE_URL}${path}`,
    lastModified: new Date(),
    changeFrequency: path === '' ? 'weekly' : 'monthly',
    priority: path === '' ? 1 : 0.7,
  }))
}
