'use client'

import { ManualPairing } from './types';

export const roundNames = ['Final', 'Semifinales', 'Cuartos de final', 'Octavos de final']
export function nextPowerOfTwo(value: number) {
  return Math.max(2, 2 ** Math.ceil(Math.log2(Math.max(2, value))))
}
export function stageName(bracketSize: number) {
  const index = Math.log2(bracketSize)
  return roundNames[index - 1] || `Ronda de ${bracketSize}`
}
export function createManualPairings(): ManualPairing[] {
  return Array.from({ length: 8 }, () => ({
    localTeamId: '',
    visitorTeamId: '',
    scheduledTime: '',
    courtNumber: '',
  }))
}
