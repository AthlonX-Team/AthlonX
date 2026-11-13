'use client'

import { useState } from 'react'
import { supabase } from '../../../lib/supabase'
import { uploadFile, Division, FinanceAccount } from '../finance-shared'
import { teamFlag } from '../team-plan/utils'
import { Cuotas } from './cuotas'
import { Usage } from './types'

// Estado, consultas y acciones de MovementForm.
export function useMovementForm({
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

  return {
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
  }
}
