'use client'

import Link from 'next/link'
import { useSignedIn } from '../../Components/use-signed-in'

// Botón de acceso: abre el formulario de registro o inicio de sesión. Con sesión iniciada lleva a Mi cuenta.
export function HomeCta({ mode, label, className }: { mode: 'login' | 'register'; label: string; className: string }) {
  const signedIn = useSignedIn() === true
  if (signedIn) return <Link href="/busqueda" className={className}>Mi cuenta</Link>
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new CustomEvent('athlonx-auth', { detail: mode }))}>
      {label}
    </button>
  )
}
