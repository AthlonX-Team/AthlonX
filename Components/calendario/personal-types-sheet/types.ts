'use client'

export type PersonalType = {
  id: string
  category: 'training' | 'match' | 'meeting' | 'personal' | 'other'
  label: string
  color: string
  default_key: string | null
  sort_order?: number
}

// Paleta fija de 12 colores: se leen bien sobre tema claro y oscuro.
