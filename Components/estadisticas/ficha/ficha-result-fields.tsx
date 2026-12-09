'use client'

import { useState } from 'react'
import { FieldLabel, inputClass } from '../../mi-equipo/ui'
import { parseAmount, statInputFor } from '../../../lib/stat-inputs'
import type { StatTest } from '../../../lib/stat-scoring'
import { FichaTimeInput } from './ficha-time-input'

export type ResultValues = Record<string, number | null>

// Campo de cantidad: solo se escriben números. Guarda el texto mientras se escribe (p. ej. "5.").
// Si es entero (repeticiones, nivel del Beep), no deja escribir el punto.
function CountField({ label, unit, entero, onValue }: { label: string; unit: string; entero?: boolean; onValue: (value: number | null) => void }) {
  const [text, setText] = useState('')
  return (
    <div className="flex items-center gap-2">
      <input
        type="text"
        inputMode={entero ? 'numeric' : 'decimal'}
        autoComplete="off"
        aria-label={label}
        className={`${inputClass} w-40`}
        value={text}
        onChange={(event) => {
          const next = event.target.value.replace(entero ? /\D/g : /[^\d.]/g, '')
          setText(next)
          onValue(parseAmount(next, entero))
        }}
        placeholder="0"
      />
      <span className="text-sm font-semibold text-[var(--ax-muted)]">{unit}</span>
    </div>
  )
}

// Un campo por test elegido: cantidades con números, tiempos como [minutos.]segundos.milésimas.
export function FichaResultFields({ tests, onValue }: { tests: StatTest[]; onValue: (testId: string, value: number | null) => void }) {
  return (
    <div className="space-y-4">
      {tests.map((test) => {
        const input = statInputFor(test)
        return (
          <div key={test.id} className="space-y-2">
            <FieldLabel>{input.label}</FieldLabel>
            {input.kind === 'tiempo' ? (
              <FichaTimeInput conMinutos={input.conMinutos} unit={input.unit} onValue={(value) => onValue(test.id, value)} />
            ) : (
              <CountField label={input.label} unit={input.unit} entero={input.entero} onValue={(value) => onValue(test.id, value)} />
            )}
            <p className="text-[13px] text-[var(--ax-muted)]">{input.hint}</p>
          </div>
        )
      })}
    </div>
  )
}
