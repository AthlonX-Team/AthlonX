'use client'

import { Button, Card, CardHeader, FieldLabel, inputClass } from '../../mi-equipo/ui'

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
        <label className="block">
          <FieldLabel>Inicio</FieldLabel>
          <input type="date" className={inputClass} value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} />
        </label>
        <label className="block">
          <FieldLabel>Fin</FieldLabel>
          <input type="date" className={inputClass} value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} />
        </label>
      </div>
      {form.lines.map((l, i) => (
        <div key={i} className="flex gap-2">
          <select
            className={inputClass}
            value={l.category}
            onChange={(e) => setForm({ ...form, lines: form.lines.map((x, j) => (j === i ? { ...x, category: e.target.value } : x)) })}
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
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
