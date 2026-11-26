'use client'

import { Info } from 'lucide-react'
import { Button, Card, CardHeader, FieldLabel, Notice, Segment, Select, inputClass } from '../../mi-equipo/ui'
import { DateField } from '../../mi-perfil/ui'
import { FilePick } from './file-pick'

// Los movimientos se pueden fechar hasta fin del año que viene (pagos programados).
const futureLimit = `${new Date().getFullYear() + 1}-12-31`
import { LockedFeature } from '../../organizacion/plan-ui/locked-feature'
import { Division, FinanceAccount } from '../finance-shared';
import { Usage } from './types'
import { useMovementForm } from './use-movement-form';

export function MovementForm({
  teamId,
  usage,
  accounts,
  divisions,
  categories,
  onCancel,
  onSaved,
  onCategory,
}: {
  teamId: string
  usage: Usage
  accounts: FinanceAccount[]
  divisions: Division[]
  categories: string[]
  onCancel: () => void
  onSaved: (text: string) => void
  onCategory: () => Promise<void>
}) {
  const {
    kind,
    setKind,
    amount,
    setAmount,
    day,
    setDay,
    category,
    setCategory,
    concept,
    setConcept,
    note,
    setNote,
    division,
    setDivision,
    account,
    setAccount,
    file,
    setFile,
    newCat,
    setNewCat,
    saving,
    setSaving,
    error,
    setError,
    receipts,
    ownCats,
    save,
    addCategory,
  } = useMovementForm({ teamId, usage, accounts, divisions, categories, onCancel, onSaved, onCategory })
  return (
    <Card>
      <CardHeader
        id="nuevo-movimiento"
        title="Nuevo movimiento"
        actions={
          <Button variant="secondary" onClick={onCancel}>
            Cancelar
          </Button>
        }
      />
      <div className="mt-5 grid gap-5 md:grid-cols-3">
        <div className="md:col-span-3">
          <FieldLabel>Tipo</FieldLabel>
          <div className="flex gap-2">
            <Segment active={kind === 'ingreso'} label="Ingreso" onClick={() => setKind('ingreso')} />
            <Segment active={kind === 'gasto'} label="Gasto" onClick={() => setKind('gasto')} />
          </div>
        </div>
        <label className="block">
          <FieldLabel>Monto</FieldLabel>
          <input className={inputClass} inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="40.00" />
        </label>
        <DateField label="Fecha" value={day} onChange={setDay} max={futureLimit} showToday />
        <Select label="División" value={division} onChange={setDivision} options={[{ value: '', label: 'Todo el equipo' }, ...divisions.map((d) => ({ value: d.id, label: d.name }))]} />
        <div className="md:col-span-3">
          <FieldLabel>Categoría</FieldLabel>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <Segment key={c} active={category === c} label={c} onClick={() => setCategory(c)} />
            ))}
          </div>
          {ownCats ? (
            <div className="mt-3 flex max-w-md gap-2">
              <input className={inputClass} value={newCat} onChange={(e) => setNewCat(e.target.value)} placeholder="Nueva categoría" />
              <Button variant="secondary" onClick={() => void addCategory()}>
                + Crear
              </Button>
            </div>
          ) : (
            <p className="mt-2 text-xs text-[var(--ax-muted)]">Plan {usage?.plan}: categorías base. Las categorías propias son del plan Pro.</p>
          )}
        </div>
        <label className="block md:col-span-3">
          <FieldLabel>Concepto</FieldLabel>
          <input className={inputClass} value={concept} onChange={(e) => setConcept(e.target.value)} placeholder="Cuota de noviembre · Camila Vega" />
        </label>
        <label className="block md:col-span-3">
          <FieldLabel>Nota</FieldLabel>
          <input className={inputClass} value={note} onChange={(e) => setNote(e.target.value)} />
        </label>
        <div className="md:col-span-3">
          <FieldLabel>Comprobante</FieldLabel>
          {receipts ? (
            <FilePick file={file} onChange={setFile} accept="image/*,application/pdf" label="Adjuntar comprobante" />
          ) : (
            <LockedFeature label="Adjuntar comprobante (foto o PDF)" />
          )}
        </div>
        {error && (
          <div className="md:col-span-3">
            <Notice tone="danger" icon={Info}>
              {error}
            </Notice>
          </div>
        )}
        <div className="flex justify-end gap-2.5 md:col-span-3">
          <Button variant="primary" disabled={saving} onClick={() => void save()}>
            {saving ? 'Guardando…' : 'Guardar movimiento'}
          </Button>
        </div>
      </div>
    </Card>
  )
}
