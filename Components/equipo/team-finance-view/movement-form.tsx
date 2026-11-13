'use client'

import { Info } from 'lucide-react'
import { useState } from 'react'
import { supabase } from '../../../lib/supabase'
import { Button, Card, CardHeader, FieldLabel, Notice, Segment, inputClass } from '../../mi-equipo/ui'
import { LockedFeature } from '../../organizacion/plan-ui/locked-feature'
import { uploadFile, Division, FinanceAccount } from '../finance-shared'
import { teamFlag } from '../team-plan/utils'
import { Cuotas } from './cuotas'
import { Usage } from './types'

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
  const [kind, setKind] = useState<'ingreso' | 'gasto'>('ingreso')
  const [amount, setAmount] = useState('')
  const [day, setDay] = useState(new Date().toISOString().slice(0, 10))
  const [category, setCategory] = useState('Cuotas')
  const [concept, setConcept] = useState('')
  const [note, setNote] = useState('')
  const [division, setDivision] = useState('')
  const [account, setAccount] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [newCat, setNewCat] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const receipts = teamFlag(usage, 'comprobantes')
  const ownCats = teamFlag(usage, 'categorias_propias')

  async function save() {
    if (!supabase) return
    const value = Number(amount)
    if (!(value > 0)) return setError('Escribe un monto mayor que cero.')
    if (!concept.trim()) return setError('Escribe el concepto.')
    setSaving(true)
    setError('')
    try {
      const receipt_path = file ? await uploadFile(teamId, 'comprobantes', file) : null
      const { error: insertError } = await supabase
        .from('team_finance_movements')
        .insert({
          team_id: teamId,
          kind,
          amount: value,
          occurred_on: day,
          category,
          concept: concept.trim(),
          note: note.trim() || null,
          division_id: division || null,
          account_id: account || null,
          receipt_path,
        })
      if (insertError) throw new Error(insertError.message)
      onSaved(kind === 'ingreso' ? 'Ingreso registrado.' : 'Gasto registrado.')
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setSaving(false)
    }
  }
  async function addCategory() {
    if (!supabase || !newCat.trim()) return
    const { error: e } = await supabase.from('team_finance_categories').insert({ team_id: teamId, name: newCat.trim(), kind })
    if (e) return setError(e.message)
    setCategory(newCat.trim())
    setNewCat('')
    await onCategory()
  }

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
        <label className="block">
          <FieldLabel>Fecha</FieldLabel>
          <input className={inputClass} type="date" value={day} onChange={(e) => setDay(e.target.value)} />
        </label>
        <label className="block">
          <FieldLabel>División</FieldLabel>
          <select className={inputClass} value={division} onChange={(e) => setDivision(e.target.value)}>
            <option value="">Todo el equipo</option>
            {divisions.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </label>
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
        <label className="block md:col-span-2">
          <FieldLabel>Concepto</FieldLabel>
          <input className={inputClass} value={concept} onChange={(e) => setConcept(e.target.value)} placeholder="Cuota de noviembre · Camila Vega" />
        </label>
        <label className="block">
          <FieldLabel>Caja</FieldLabel>
          <select className={inputClass} value={account} onChange={(e) => setAccount(e.target.value)}>
            <option value="">Sin caja</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block md:col-span-3">
          <FieldLabel>Nota</FieldLabel>
          <input className={inputClass} value={note} onChange={(e) => setNote(e.target.value)} />
        </label>
        <div className="md:col-span-3">
          <FieldLabel>Comprobante</FieldLabel>
          {receipts ? (
            <input type="file" accept="image/*,application/pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="text-sm text-[var(--ax-text)]" />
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
