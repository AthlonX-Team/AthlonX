'use client'

import { AccountType } from './types';

export const ACCOUNT_LABEL: Record<AccountType, string> = { persona: 'Persona', equipo: 'Equipo', organizacion: 'Organización' }
export const STEP_MS = 240

// Animaciones entre pasos. Se desactivan si el usuario pide movimiento reducido.
export const STEP_STYLES = `
@keyframes athlonxStepIn { from { opacity: 0; transform: translateX(22px); } to { opacity: 1; transform: translateX(0); } }
@keyframes athlonxStepBack { from { opacity: 0; transform: translateX(-22px); } to { opacity: 1; transform: translateX(0); } }
.athlonx-step { animation: athlonxStepIn 460ms cubic-bezier(.22,.8,.2,1) both; }
.athlonx-step-back { animation: athlonxStepBack 460ms cubic-bezier(.22,.8,.2,1) both; }
@media (prefers-reduced-motion: reduce) { .athlonx-step, .athlonx-step-back { animation: none; } }
`
export function normalizeText(text: string) {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}
