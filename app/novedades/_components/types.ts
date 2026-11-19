export type ReleaseSection = { title: string; body: string }
export type Release = { version: string; title: string; published_at: string | null; sections: ReleaseSection[] }

// Ancla de cada versión para el índice (v2.5.25 → version-v2-5-25).
export function releaseAnchor(version: string) {
  return `version-${version.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`
}

export function releaseDate(value: string | null) {
  return value ? new Date(value).toLocaleDateString('es-PA', { day: 'numeric', month: 'long', year: 'numeric' }) : null
}
