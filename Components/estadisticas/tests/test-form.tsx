'use client'

import { FormEvent, useState } from 'react'
import { Info } from 'lucide-react'
import { statAttributes, type StatAttribute, type StatTest } from '../../../lib/stat-scoring'
import { Button, FieldLabel, Notice, Select, inputClass } from '../../mi-equipo/ui'
import type { StatTestInput } from './use-stat-tests'

const units = ['cm', 'm', 's', 'kg', 'kg/peso', 'nivel', 'repeticiones']
const sports = [
  { value: 'general', label: 'General' },
  { value: 'futbol', label: 'Fútbol' },
  { value: 'baloncesto', label: 'Baloncesto' },
  { value: 'rugby', label: 'Rugby' },
]

// Clase del botón de Mayor o Menor según esté seleccionado.
function betterClass(active: boolean) {
  return active ? 'bg-[var(--ax-accent)] text-[var(--ax-on-accent)]' : 'text-[var(--ax-muted)]'
}

// Formulario en línea para crear o editar un test propio del equipo.
export function TestForm({ initial, onSave, onCancel }: { initial: StatTest | null; onSave: (input: StatTestInput) => Promise<string>; onCancel: () => void }) {
  const [name, setName] = useState(initial?.nombre ?? '')
  const [attribute, setAttribute] = useState<StatAttribute>(initial?.atributo ?? 'potencia')
  const [unit, setUnit] = useState(initial?.unidad ?? 'cm')
  const [better, setBetter] = useState<'mayor' | 'menor'>(initial?.mejor_si ?? 'mayor')
  const [sport, setSport] = useState(initial?.deporte ?? 'general')
  const [protocol, setProtocol] = useState(initial?.protocolo ?? '')
  const [source, setSource] = useState(initial?.fuente ?? '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name.trim()) return setError('Escribe el nombre del test.')
    if (protocol.length > 500) return setError('El protocolo no puede pasar de 500 caracteres.')
    setSaving(true)
    setError('')
    const failure = await onSave({ nombre: name.trim(), atributo: attribute, unidad: unit, mejor_si: better, deporte: sport, protocolo: protocol.trim(), fuente: source.trim() })
    setSaving(false)
    if (failure) return setError(failure)
  }

  return (
    <form onSubmit={submit} className="space-y-4" aria-label={initial ? 'Editar test' : 'Nuevo test'}>
      <div>
        <FieldLabel>Nombre</FieldLabel>
        <input className={inputClass} value={name} onChange={(event) => setName(event.target.value)} maxLength={80} required />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Select label="Atributo" value={attribute} onChange={(value) => setAttribute(value as StatAttribute)} options={statAttributes.map((item) => ({ value: item.id, label: item.label }))} />
        <Select label="Unidad" value={unit} onChange={setUnit} options={units.map((item) => ({ value: item, label: item }))} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <FieldLabel>Mejor si es</FieldLabel>
          <div className="flex gap-1 rounded-[10px] border border-[var(--ax-line-strong)] p-1" role="group" aria-label="Mejor si es">
            {(['mayor', 'menor'] as const).map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={better === option}
                onClick={() => setBetter(option)}
                className={`h-8 flex-1 cursor-pointer rounded-[8px] text-sm font-semibold capitalize ${betterClass(better === option)}`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
        <Select label="Deporte" value={sport} onChange={setSport} options={sports} />
      </div>
      <div>
        <FieldLabel>Protocolo</FieldLabel>
        <textarea className={`${inputClass} h-20 py-2`} value={protocol} onChange={(event) => setProtocol(event.target.value)} maxLength={500} />
      </div>
      <div>
        <FieldLabel>Fuente de referencia (opcional)</FieldLabel>
        <input className={inputClass} value={source} onChange={(event) => setSource(event.target.value)} maxLength={200} />
      </div>
      {error && (
        <Notice tone="danger" icon={Info}>
          {error}
        </Notice>
      )}
      <div className="flex gap-2">
        <Button type="submit" variant="primary" disabled={saving}>
          {saving ? 'Guardando…' : 'Guardar'}
        </Button>
        <Button variant="ghost" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </form>
  )
}
