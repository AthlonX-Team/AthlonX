'use client'

export type Linea = { bucket?: string; equipo?: string; bytes: number; cantidad: number }
export type Uso = {
  generado: string
  supabase: {
    base_bytes: number
    base_limite: number
    base_excede: boolean
    archivos_bytes: number
    archivos_limite: number
    archivos_excede: boolean
    archivos_cantidad: number
    por_bucket: Linea[]
  }
  cloudflare: {
    bytes: number
    limite: number
    excede: boolean
    cantidad: number
    por_bucket: Linea[]
    por_equipo: Linea[]
  }
}
