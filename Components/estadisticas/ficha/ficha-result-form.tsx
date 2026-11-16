'use client'

import { FormEvent, useState } from 'react'
import { Info } from 'lucide-react'
import { supabase } from '../../../lib/supabase'
import { requiredTestSlugs, statAttributes, type StatAttribute, type StatTest } from '../../../lib/stat-scoring'
import { statInputFor } from '../../../lib/stat-inputs'
import { Button, FieldLabel, Notice, Select, inputClass } from '../../mi-equipo/ui'
import { FichaResultFields, type ResultValues } from './ficha-result-fields'

// Registro de resultados: primero el atributo. Si el atributo tiene tests obligatorios (Fuerza), se piden y guardan todos juntos.
export function FichaResultForm({ teamId, playerId, tests, onSaved, onCancel }: { teamId: string; playerId: string; tests: StatTest[]; onSaved: () => void; onCancel: () => void }) {
  const available = statAttributes.filter((item) => tests.some((test) => test.atributo === item.id))
  const [attribute, setAttribute] = useState<StatAttribute>(available[0]?.id ?? 'fuerza')
  const [testId, setTestId] = useState('')
  const [values, setValues] = useState<ResultValues>({})
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const attributeTests = tests.filter((test) => test.atributo === attribute)
  const required = requiredTestSlugs[attribute]
  const group = required ? attributeTests.filter((test) => test.slug && required.includes(test.slug)) : []
  const currentId = attributeTests.some((test) => test.id === testId) ? testId : (attributeTests[0]?.id ?? '')
  const chosen = required ? group : attributeTests.filter((test) => test.id === currentId)

  function chooseAttribute(next: string) {
    setAttribute(next as StatAttribute)
    setTestId('')
    setValues({})
  }

  function chooseTest(next: string) {
    setTestId(next)
    setValues({})
  }

  function changeValue(id: string, value: number | null) {
    setValues((current) => ({ ...current, [id]: value }))
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase) return setError('Supabase no está configurado.')
    if (chosen.length === 0) return setError('Elige un atributo con tests.')
    const missing = chosen.filter((test) => values[test.id] === null || values[test.id] === undefined)
    if (missing.length > 0) {
      return setError(missing.length === chosen.length ? 'Escribe el resultado.' : `Falta el resultado de: ${missing.map((test) => statInputFor(test).label).join(', ')}.`)
    }
    for (const test of chosen) {
      const input = statInputFor(test)
      const value = values[test.id] ?? 0
      if (input.kind === 'tiempo' && value <= 0) return setError(`El tiempo de ${input.label.toLowerCase()} debe ser mayor que 0.`)
      if (input.min !== undefined && value < input.min) return setError(`${input.label}: el valor mínimo es ${input.min} ${input.unit}.`)
      if (input.max !== undefined && value > input.max) return setError(`${input.label}: el valor máximo es ${input.max} ${input.unit}.`)
    }
    setSaving(true)
    setError('')
    const { data: userData } = await supabase.auth.getUser()
    const rows = chosen.map((test) => ({
      team_id: teamId,
      player_id: playerId,
      test_id: test.id,
      valor: values[test.id],
      fecha: date,
      notas: notes.trim() || null,
      medido_por: userData.user?.id ?? null,
    }))
    const { error: insertError } = await supabase.from('stat_test_results').insert(rows)
    setSaving(false)
    if (insertError) return setError(insertError.message)
    onSaved()
  }

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2" aria-label="Registrar resultado de test">
      <div className="sm:col-span-2">
        <Select label="Atributo" value={attribute} onChange={chooseAttribute} options={available.map((item) => ({ value: item.id, label: item.label }))} />
      </div>
      {!required && attributeTests.length > 0 && (
        <div className="sm:col-span-2">
          <Select label="Test" value={currentId} onChange={chooseTest} options={attributeTests.map((test) => ({ value: test.id, label: test.nombre }))} />
        </div>
      )}
      {required && (
        <div className="sm:col-span-2">
          <Notice tone="neutral" icon={Info}>
            Este atributo requiere sus tests obligatorios. Se registran juntos.
          </Notice>
        </div>
      )}
      <div className="sm:col-span-2">
        <FichaResultFields key={`${attribute}-${currentId}`} tests={chosen} onValue={changeValue} />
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
        <Button type="submit" variant="primary" disabled={saving || chosen.length === 0}>
          {saving ? 'Guardando…' : 'Guardar resultado'}
        </Button>
        <Button variant="ghost" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </form>
  )
}
