'use client'

import { Ejercicio } from '../../../lib/exercises'
import { BorradorLinea } from '../gym/linea-editable'

export function nuevaLinea(e: Ejercicio, propio: boolean): Borrador {
  return {
    clave: crypto.randomUUID(),
    slug: propio ? null : (e.slug ?? null),
    ejercicio_id: propio ? (e.id ?? null) : null,
    nombre: e.nombre,
    grupo: e.grupo,
    equipo: e.equipo,
    imagenes: e.imagenes ?? [],
    foto_url: propio ? (e.foto_url ?? null) : null,
    series: 4,
    repeticiones: '10',
    peso: null,
    unidad: 'kg',
    descanso_seg: 60,
  }
}

export type Borrador = BorradorLinea
