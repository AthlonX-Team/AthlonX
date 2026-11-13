'use client'

import { useEffect, useRef, useState } from 'react'
import type { CountryCode } from 'libphonenumber-js'
import { phoneCountries } from '../../../lib/phone'

export const labelClass = 'block text-[13px] font-semibold text-[var(--ax-text-secondary)]'

// Valor en modo lectura (componente "Dato/Lectura"): los datos vacíos se muestran atenuados.
export const monthNames = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
export const weekdayShort = ['Do', 'Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sa']
export const isoPattern = /^\d{4}-\d{2}-\d{2}$/
export function pad2(value: number) {
  return String(value).padStart(2, '0')
}
export function todayIso() {
  const now = new Date()
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`
}
export function partsOf(iso: string) {
  const [year, month, day] = iso.split('-').map(Number)
  return { year, month: month - 1, day }
}
export const roundIconButton = 'flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[var(--ax-text)] hover:bg-[var(--ax-hover)] disabled:cursor-not-allowed disabled:opacity-30'

// Selector de fecha con el estilo de AthlonX (reemplaza el calendario nativo del navegador).
// name: agrega un input oculto para formularios que leen el valor por nombre.
// startView 'years': sin fecha elegida abre en la lista de años (útil para fecha de nacimiento).
// labelClassName / triggerClassName: permiten usarlo fuera del panel (por ejemplo, en el registro).
export function countryName(iso: CountryCode) {
  return phoneCountries().find((country) => country.iso === iso)?.name ?? iso
}

// Copia el código y confirma con "Copiado" durante 2 segundos.
export function useSaveStatus() {
  const [state, setState] = useState<string>('idle')
  const timer = useRef<number | null>(null)
  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current)
    },
    []
  )
  async function run(task: () => Promise<string>) {
    if (timer.current) window.clearTimeout(timer.current)
    setState('saving')
    const failure = await task()
    setState(failure || 'saved')
    if (!failure) timer.current = window.setTimeout(() => setState('idle'), 2500)
    return failure
  }
  return { state, run }
}
export function initialsOf(text: string) {
  return text
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}
