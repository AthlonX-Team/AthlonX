'use client'

import { useState } from 'react'
import { Button, Card, CardHeader, inputClass } from '../../../../../Components/mi-equipo/ui'
import { TempAccount } from './types'

export function TempPasswordBox({ account, onClose }: { account: TempAccount; onClose: () => void }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(account.password)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <Card>
      <CardHeader
        id="equipo-temporal"
        title="Contraseña temporal"
        subtitle={`Para ${account.email}. Al ingresar, la cuenta debe cambiarla por una propia.`}
        actions={
          <Button variant="secondary" onClick={onClose}>
            Cerrar
          </Button>
        }
      />
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <input
          readOnly
          aria-label="Contraseña temporal"
          value={account.password}
          onClick={(e) => {
            e.currentTarget.select()
            void copy()
          }}
          className={`${inputClass} font-mono`}
        />
        <Button variant="primary" onClick={() => void copy()}>
          {copied ? 'Copiada' : 'Copiar'}
        </Button>
      </div>
      <p className="mt-3 text-xs text-[var(--ax-muted)]">Esta contraseña solo se muestra ahora. Entrégala por un canal privado.</p>
    </Card>
  )
}
