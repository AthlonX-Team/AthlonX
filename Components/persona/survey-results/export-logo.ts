'use client'

// Logo de AthlonX para los reportes: la versión de letras oscuras, que se lee bien sobre papel blanco.
const LOGO_PATH = '/Logo/Horizontal-oscuro.png'

export async function loadLogo() {
  const response = await fetch(LOGO_PATH)
  const bytes = new Uint8Array(await response.arrayBuffer())
  let binary = ''
  // Por bloques para no superar el límite de argumentos de String.fromCharCode.
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  const base64 = btoa(binary)
  return { base64, dataUrl: `data:image/png;base64,${base64}` }
}

// Colores de los reportes: tinta oscura de la marca, acento lima y filas alternas suaves.
export const reportColors = {
  ink: '1B1F1A',
  accent: 'B4FF45',
  muted: '6B7280',
  zebra: 'F4F7F1',
  line: 'D9DED3',
}
