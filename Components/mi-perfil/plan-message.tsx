'use client'

import { Info } from 'lucide-react'
import { Notice } from '../mi-equipo/ui'

export type PlanMessageData = { tone: 'success' | 'danger'; text: string; href?: string }

// Mensaje de la compra. Si trae href, muestra un enlace para resolverlo (por ejemplo, completar la dirección).
export function PlanMessage({ message }: { message: PlanMessageData }) {
  return (
    <Notice tone={message.tone === 'success' ? 'success' : 'danger'} icon={Info}>
      {message.text}
      {message.href && (
        <a href={message.href} className="mt-2 block font-semibold underline">
          Completar mi dirección
        </a>
      )}
    </Notice>
  )
}
