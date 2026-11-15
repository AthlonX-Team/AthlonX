'use client'

import { FormEvent, useEffect, useState } from 'react'
import { Info } from 'lucide-react'
import { supabase } from '../../../lib/supabase'
import type { StatTest } from '../../../lib/stat-scoring'
import { statInputFor } from '../../../lib/stat-inputs'
import { Button, FieldLabel, Notice, Select, inputClass } from '../../mi-equipo/ui'
import { FichaValueStepper } from './ficha-value-stepper'

// Panel en línea para registrar el resultado de un test del jugador. El valor se ajusta con botones.
export function FichaResultForm({ teamId, playerId, tests, onSaved, onCancel }: { teamId: string; playerId: string; tests: StatTest[]; onSaved: () => void; onCancel: () => void }) {
  const [testId, setTestId] = useState(tests[0]?.id ?? '')
  const test = tests.find((item) => item.id === testId)
  const input = statInputFor(test)
  const [value, setValue] = useState(input.start)
  const [bodyWeight, setBodyWeight] = useState<number | null>(null)
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  // Para el 1RM hace falta el último peso del jugador: el resultado se guarda como kg ÷ peso corporal.
  useEffect(() => {
    if (!input.bodyRatio || !supabase) return
    let active = true
    void supabase
      .from('player_measurements')
      .select('peso_kg')
      .eq('player_id', playerId)
      .not('peso_kg', 'is', null)
      .order('medido_en', { ascending: false })
      .limit(1)
      .then(({ data }) => {
        if (active) setBodyWeight(data?.[0]?.peso_kg ?? null)
      })
    return () => {
      active = false
    }
  }, [input.bodyRatio, playerId])

  function chooseTest(next: string) {
    setTestId(next)
    setValue(statInputFor(tests.find((item) => item.id === next)).start)
  }

  const needsWeight = input.bodyRatio && bodyWeight === null
  const stored = input.bodyRatio && bodyWeight ? Number((value / bodyWeight).toFixed(3)) : value

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase) return setError('Supabase no está configurado.')
    if (!testId) return setError('Elige un test.')
    if (needsWeight) return setError('Registra primero el peso del jugador en Medidas.')
    setSaving(true)
    setError('')
    const { data: userData } = await supabase.auth.getUser()
    const row = { team_id: teamId, player_id: playerId, test_id: testId, valor: stored, fecha: date, notas: notes.trim() || null, medido_por: userData.user?.id ?? null }
    const { error: insertError } = await supabase.from('stat_test_results').insert(row)
    setSaving(false)
    if (insertError) return setError(insertError.message)
    onSaved()
  }

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2" aria-label="Registrar resultado de test">
      <div className="sm:col-span-2">
        <Select label="Test" value={testId} onChange={chooseTest} options={tests.map((item) => ({ value: item.id, label: item.nombre }))} />
      </div>
      <div className="space-y-2 sm:col-span-2">
        <FieldLabel>{input.label}</FieldLabel>
        <FichaValueStepper input={input} value={value} onChange={setValue} />
        <p className="text-[13px] text-[var(--ax-muted)]">{input.hint}</p>
        {input.bodyRatio && bodyWeight !== null && (
          <p className="text-[13px] text-[var(--ax-muted)]">
            Se guarda {stored.toFixed(3)} × peso corporal ({bodyWeight} kg).
          </p>
        )}
        {needsWeight && (
          <Notice tone="warning" icon={Info}>
            Este test necesita el peso del jugador. Regístralo en Medidas y vuelve aquí.
          </Notice>
        )}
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
        <Button type="submit" variant="primary" disabled={saving || tests.length === 0 || needsWeight}>
          {saving ? 'Guardando…' : 'Guardar resultado'}
        </Button>
        <Button variant="ghost" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </form>
  )
}
