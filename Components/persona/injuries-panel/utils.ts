'use client'

import { Status } from './types';

export const statusLabels: Record<Status, string> = { activa: 'Activa', en_recuperacion: 'En recuperación', de_alta: 'De alta' }
// Una lesión nueva empieza en recuperación. El atleta solo cambia entre recuperación y alta.
export const statusChoices: Status[] = ['en_recuperacion', 'de_alta']
export const maxFileBytes = 5 * 1024 * 1024
export const acceptedFiles = 'application/pdf,image/jpeg,image/png'
export function formatDate(value: string) {
  return new Date(value).toLocaleDateString('es-PA', { day: 'numeric', month: 'short', year: 'numeric' })
}

// Historial de lesiones del atleta. Sin límite por plan.
// Obligatorias: nombre, descripción y recuperación. Opcionales: diagnóstico médico y alta médica.
// Historial de lesiones del atleta (sección de Carga y salud).
