'use client'

import { Barra } from './barra';

export function tamano(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MB`
  return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`
}
export function porcentaje(usado: number, limite: number) {
  if (!limite) return 0
  return Math.min(100, (usado / limite) * 100)
}

// Barra de uso. Pasa a tono de aviso al 80% y a peligro cuando se excede.
