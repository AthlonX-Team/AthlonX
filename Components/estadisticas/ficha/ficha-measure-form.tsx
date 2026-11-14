'use client'

import { FormEvent, useState } from 'react'
import { supabase } from '../../../lib/supabase'
import { Button, FieldLabel, Notice, inputClass } from '../../mi-equipo/ui'
import { Info } from 'lucide-react'

// Panel en línea para registrar estatura, peso y envergadura de un jugador.
export function FichaMeasureForm({ teamId, playerId, onSaved, onCancel }: { teamId: string; playerId: string; onSaved: () => void; onCancel: () => void }) {
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [height, setHeight] = useState('')
  const [weight, setWeight] = useState('')
  const [wingspan, setWingspan] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase) return setError('Supabase no está configurado.')
    const values = { estatura_cm: toNumber(height), peso_kg: toNumber(weight), envergadura_cm: toNumber(wingspan) }
    if (values.estatura_cm === null && values.peso_kg === null && values.envergadura_cm === null) return setError('Escribe al menos una medida.')
    setSaving(true)
    setError('')
    const { data: userData } = await supabase.auth.getUser()
    const { error: insertError } = await supabase.from('player_measurements').insert({ team_id: teamId, player_id: playerId, medido_en: date, medido_por: userData.user?.id ?? null, ...values })
    setSaving(false)
    if (insertError) return setError(insertError.message)
    onSaved()
  }

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2" aria-label="Registrar medidas">
      <div>
        <FieldLabel>Fecha de medición</FieldLabel>
        <input type="date" className={inputClass} value={date} onChange={(event) => setDate(event.target.value)} required />
      </div>
      <div>
        <FieldLabel>Estatura (cm)</FieldLabel>
        <input type="number" min={50} max={250} step="0.1" className={inputClass} value={height} onChange={(event) => setHeight(event.target.value)} />
      </div>
      <div>
        <FieldLabel>Peso (kg)</FieldLabel>
        <input type="number" min={10} max={300} step="0.1" className={inputClass} value={weight} onChange={(event) => setWeight(event.target.value)} />
      </div>
      <div>
        <FieldLabel>Envergadura (cm)</FieldLabel>
        <input type="number" min={50} max={300} step="0.1" className={inputClass} value={wingspan} onChange={(event) => setWingspan(event.target.value)} />
      </div>
      {error && (
        <div className="sm:col-span-2">
          <Notice tone="danger" icon={Info}>
            {error}
          </Notice>
        </div>
      )}
      <div className="flex gap-2 sm:col-span-2">
        <Button type="submit" variant="primary" disabled={saving}>
          {saving ? 'Guardando…' : 'Guardar medidas'}
        </Button>
        <Button variant="ghost" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </form>
  )
}

// Número del formulario o null si el campo está vacío o no es válido.
export function toNumber(value: string): number | null {
  if (value.trim() === '') return null
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}
