'use client'

import { Ejercicio } from '../../../lib/exercises';
import { Borrador } from './types';

export function nuevaLinea(e: Ejercicio, propio: boolean): Borrador {
  return {
    clave: crypto.randomUUID(),
    slug: propio ? null : (e.slug ?? null),
    ejercicio_id: propio ? (e.id ?? null) : null,
    nombre: e.nombre,
    grupo: e.grupo,
    equipo: e.equipo,
    imagenes: e.imagenes ?? [],
    series: 4,
    repeticiones: '10',
    peso: null,
    unidad: 'kg',
    descanso_seg: 60,
  }
}
