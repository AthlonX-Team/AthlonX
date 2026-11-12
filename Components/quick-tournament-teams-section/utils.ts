'use client'

import { Modality } from './types';

export const normalize = (value: string) => value.trim().toLocaleLowerCase('es-PA')
export const rugbySevensPositions = [
  'Pilar izquierdo',
  'Hooker',
  'Pilar derecho',
  'Medio scrum',
  'Apertura',
  'Centro',
  'Zaguero',
]
export const rugbyFifteenPositions = [
  'Pilar izquierdo',
  'Hooker',
  'Pilar derecho',
  'Segunda línea izquierdo',
  'Segunda línea derecho',
  'Ala cerrado',
  'Ala abierto',
  'Octavo',
  'Medio scrum',
  'Apertura',
  'Ala izquierdo',
  'Centro interior',
  'Centro exterior',
  'Ala derecho',
  'Zaguero',
]
export const footballPositions = [
  'Portero',
  'Defensa',
  'Lateral',
  'Mediocampista',
  'Extremo',
  'Delantero',
]
export function getPositionOptions(modality: Modality | null) {
  const modalityKey = `${modality?.code || ''} ${modality?.name || ''}`.toLocaleLowerCase('es-PA')

  if (modalityKey.includes('futbol') || modalityKey.includes('fútbol')) {
    return footballPositions
  }

  if (modalityKey.includes('seven') || modalityKey.includes('sevens')) {
    return rugbySevensPositions
  }

  if (modalityKey.includes('xv') || modalityKey.includes('15') || modalityKey.includes('quince')) {
    return rugbyFifteenPositions
  }

  return ['Posición general']
}
