'use client'

import { FormEvent, useState } from 'react'
import { Info } from 'lucide-react'
import { supabase } from '../../../lib/supabase'
import type { StatTest } from '../../../lib/stat-scoring'
import { Button, FieldLabel, Notice, Select, inputClass } from '../../mi-equipo/ui'
import { toNumber } from './ficha-measure-form'

// Panel en línea para registrar el resultado de un test del jugador.
export function FichaResultForm({ teamId, playerId, tests, onSaved, onCancel }: { teamId: string; playerId: string; tests: StatTest[]; onSaved: () => void; onCancel: () => void }) {
  const [testId, setTestId] = useState(tests[0]?.id ?? '')
  const [value, setValue] = useState('')
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const amount = toNumber(value)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase) return setError('Supabase no está configurado.')
    if (!testId || amount === null) return setError('Elige un test y escribe el valor.')
    setSaving(true)
    setError('')
    const { data: userData } = await supabase.auth.getUser()
    const row = { team_id: teamId, player_id: playerId, test_id: testId, valor: amount, fecha: date, notas: notes.trim() || null, medido_por: userData.user?.id ?? null }
    const { error: insertError } = await supabase.from('stat_test_results').insert(row)
    setSaving(false)
    if (insertError) return setError(insertError.message)
    onSaved()
  }

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2" aria-label="Registrar resultado de test">
      <div className="sm:col-span-2">
        <Select label="Test" value={testId} onChange={setTestId} options={tests.map((test) => ({ value: test.id, label: test.nombre }))} />
      </div>
      <div>
        <FieldLabel>Valor{tests.find((test) => test.id === testId) ? ` (${tests.find((test) => test.id === testId)!.unidad})` : ''}</FieldLabel>
        <input type="number" step="any" className={inputClass} value={value} onChange={(event) => setValue(event.target.value)} required />
      </div>
      <div>
        <FieldLabel>Fecha</FieldLabel>
        <input type="date" className={inputClass} value={date} onChange={(event) => setDate(event.target.value)} required />
      </div>
      <div className="sm:col-span-2">
        <FieldLabel>Notas (opcional)</FieldLabel>
        <input className={inputClass} value={notes} onChange={(event) => setNotes(event.target.value)} maxLength={300} />
      </div>
      {error && (
        <div className="sm:col-span-2">
          <Notice tone="danger" icon={Info}>
            {error}
          </Notice>
        </div>
      )}
      <div className="flex gap-2 sm:col-span-2">
        <Button type="submit" variant="primary" disabled={saving || tests.length === 0}>
          {saving ? 'Guardando…' : 'Guardar resultado'}
        </Button>
        <Button variant="ghost" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </form>
  )
}
