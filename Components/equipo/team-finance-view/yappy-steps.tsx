'use client'

import { Check, Copy } from 'lucide-react'
import { useState } from 'react'

export const YAPPY_SITE = 'https://athlonx.world'

// Guía para crear el Botón de Pago en Yappy Comercial (según la documentación de Yappy).
export function YappySteps() {
  const [copied, setCopied] = useState(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(YAPPY_SITE)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      /* sin portapapeles: el texto queda visible para copiarlo a mano */
    }
  }
  const steps = [
    'Entra a la web de Yappy Comercial con un usuario administrador.',
    'Ve a Productos → Botón de Pago y pulsa “Crear botón de pago”.',
    'En la dirección del sitio web escribe la de AthlonX y pulsa “Activar”.',
    'Pulsa “Generar clave secreta”. Yappy te muestra el ID de comercio y la clave secreta.',
    'Copia los dos datos y pégalos aquí abajo.',
  ]
  return (
    <ol className="space-y-3">
      {steps.map((step, index) => (
        <li key={step} className="flex gap-3">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--ax-accent-soft)] text-xs font-bold text-[var(--ax-accent-text)]">{index + 1}</span>
          <div className="min-w-0 space-y-2 pt-0.5 text-sm leading-6 text-[var(--ax-text-secondary)]">
            <p>{step}</p>
            {index === 2 && (
              <div className="flex flex-wrap items-center gap-2">
                <code className="rounded-lg border border-[var(--ax-line)] bg-[var(--ax-surface-sunken)] px-2.5 py-1 text-[13px] text-[var(--ax-text)]">{YAPPY_SITE}</code>
                <button
                  type="button"
                  onClick={() => void copy()}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1 text-[13px] font-semibold text-[var(--ax-accent-text)] hover:bg-[var(--ax-hover)]"
                >
                  {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                  {copied ? 'Copiado' : 'Copiar'}
                </button>
              </div>
            )}
          </div>
        </li>
      ))}
    </ol>
  )
}
