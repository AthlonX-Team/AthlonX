'use client'

import { KeyRound, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { usePasswordStatus } from '../lib/password-status'

const DISMISS_KEY = 'athlonx-password-tip-dismissed'

// Sugerencia para quien entra con Google y no tiene contraseña. Sale en cada sesión (al volver a entrar),
// se puede cerrar y nunca bloquea nada. No se muestra en Mi perfil, donde ya está la tarjeta para crearla.
export function PasswordSuggestion() {
  const pathname = usePathname() ?? ''
  const status = usePasswordStatus()
  const [dismissed, setDismissed] = useState(true)

  useEffect(() => {
    try {
      setDismissed(window.sessionStorage.getItem(DISMISS_KEY) === '1')
    } catch {
      setDismissed(false)
    }
  }, [])

  function close() {
    setDismissed(true)
    try {
      window.sessionStorage.setItem(DISMISS_KEY, '1')
    } catch {
      /* sin almacenamiento: se oculta solo en esta página */
    }
  }

  if (dismissed || status.hasPassword !== false || !status.usesGoogle || pathname.startsWith('/mi-perfil')) return null
  return (
    <aside
      aria-label="Sugerencia de seguridad"
      className="ax-drop-in fixed bottom-4 right-4 z-50 w-[min(360px,calc(100vw-2rem))] rounded-[14px] border border-[var(--ax-line-strong)] bg-[var(--ax-surface-raised)] p-4 shadow-[var(--ax-shadow-pop)]"
    >
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[var(--ax-accent-soft)] text-[var(--ax-accent-text)]">
          <KeyRound size={18} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-[var(--ax-text)]">Crea una contraseña</p>
          <p className="mt-1 text-[13px] leading-5 text-[var(--ax-muted)]">Por si algún día no puedes entrar con Google.</p>
          <Link href="/mi-perfil?seccion=seguridad" onClick={close} className="mt-2 inline-block text-[13px] font-semibold text-[var(--ax-accent-text)] underline-offset-4 hover:underline">
            Crear contraseña
          </Link>
        </div>
        <button type="button" onClick={close} aria-label="Cerrar sugerencia" className="cursor-pointer rounded-lg p-1 text-[var(--ax-muted)] hover:bg-[var(--ax-hover)] hover:text-[var(--ax-text)]">
          <X size={16} aria-hidden="true" />
        </button>
      </div>
    </aside>
  )
}
