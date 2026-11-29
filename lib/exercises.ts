// Catálogo de ejercicios en Cloudflare R2 (tráfico de salida gratis).
export const CATALOG_URL = 'https://pub-75dd5c9d2e6e40b99b4f6d7e0d2ee8ed.r2.dev'

export function imagenEjercicio(ruta: string | undefined) {
  return ruta ? `${CATALOG_URL}/${ruta}` : null
}

// Foto personalizada de un ejercicio propio.
export const FOTO_MAX_BYTES = 5 * 1024 * 1024
export const FOTO_MAX_LADO = 2000
export const FOTO_TIPOS = ['image/webp', 'image/jpeg', 'image/png']

export const GRUPOS = ['pecho', 'espalda', 'pierna', 'hombro', 'brazo', 'core', 'cardio'] as const
export type Grupo = (typeof GRUPOS)[number]

export const GRUPO_LABEL: Record<string, string> = {
  pecho: 'Pecho',
  espalda: 'Espalda',
  pierna: 'Pierna',
  hombro: 'Hombro',
  brazo: 'Brazo',
  core: 'Core',
  cardio: 'Cardio',
}

export type Ejercicio = {
  slug?: string
  id?: string
  nombre: string
  grupo: string
  equipo: string | null
  nivel?: string | null
  musculos?: string[]
  imagenes?: string[]
  notas?: string | null
  foto_url?: string | null
}

export type LineaRutina = {
  posicion?: number
  slug: string | null
  ejercicio_id: string | null
  nombre: string
  grupo: string
  equipo: string | null
  imagenes: string[]
  foto_url?: string | null
  series: number | null
  repeticiones: string | null
  peso: number | null
  unidad: 'kg' | 'lb' | null
  descanso_seg: number | null
}

export type Rutina = {
  id: string
  nombre: string
  descripcion: string | null
  mostrar_en_perfil: boolean
  actualizada: string
  ejercicios: LineaRutina[]
}

export type Limites = { pro: boolean; rutinas: number; por_rutina: number; propios: number }
