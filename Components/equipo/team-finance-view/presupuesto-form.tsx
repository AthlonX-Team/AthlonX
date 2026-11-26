'use client'

import { Button, Card, CardHeader, FieldLabel, Select, inputClass } from '../../mi-equipo/ui'
import { DateField } from '../../mi-perfil/ui'

// Un presupuesto puede planificar hasta cinco años hacia adelante.
const futureLimit = `${new Date().getFullYear() + 5}-12-31`

export type BudgetDraft = { name: string; start: string; end: string; lines: Array<{ category: string; amount: string }> }

// Formulario de un presupuesto nuevo: nombre, fechas del periodo y una línea por categoría.
export function PresupuestoForm({
  form,
  setForm,
  categories,
  onCancel,
  onSave,
}: {
  form: BudgetDraft
  setForm: (value: BudgetDraft) => void
  categories: string[]
  onCancel: () => void
  onSave: () => void
}) {
  return (
    <Card className="flex flex-col gap-4">
      <CardHeader id="nuevo-presupuesto" title="Nuevo presupuesto" actions={<Button variant="secondary" onClick={onCancel}>Cancelar</Button>} />
      <div className="grid gap-4 md:grid-cols-3">
        <label className="block">
          <FieldLabel>Nombre</FieldLabel>
          <input className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Temporada 2026" />
        </label>
        <DateField label="Inicio" value={form.start} onChange={(start) => setForm({ ...form, start })} max={futureLimit} />
        <DateField label="Fin" value={form.end} onChange={(end) => setForm({ ...form, end })} min={form.start || undefined} max={futureLimit} />
      </div>
      {form.lines.map((l, i) => (
        <div key={i} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-end gap-2">
          <Select
            label="Categoría"
            hideLabel={i > 0}
            value={l.category}
            onChange={(category) => setForm({ ...form, lines: form.lines.map((x, j) => (j === i ? { ...x, category } : x)) })}
            options={categories.map((c) => ({ value: c, label: c }))}
          />
          <input
            className={inputClass}
            inputMode="decimal"
            placeholder="Monto"
            value={l.amount}
            onChange={(e) => setForm({ ...form, lines: form.lines.map((x, j) => (j === i ? { ...x, amount: e.target.value } : x)) })}
          />
        </div>
      ))}
      <div className="flex gap-2">
        <Button variant="secondary" onClick={() => setForm({ ...form, lines: [...form.lines, { category: categories[0], amount: '' }] })}>
          + Categoría
        </Button>
        <Button variant="primary" disabled={!form.name.trim() || !form.start || !form.end} onClick={onSave}>
          Guardar presupuesto
        </Button>
      </div>
    </Card>
  )
}
