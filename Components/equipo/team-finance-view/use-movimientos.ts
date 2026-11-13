'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase'
import { monthStart, Division, Movement } from '../finance-shared';
import { teamFlag } from '../team-plan/utils'
import { Msg, Usage } from './types'

// Estado, consultas y acciones de Movimientos.
export function useMovimientos({
  teamId,
  usage,
  movements,
  divisions,
  categories,
  names,
  onChange,
  setMessage,
}: {
  teamId: string
  usage: Usage
  movements: Movement[]
  divisions: Division[]
  categories: string[]
  names: Record<string, string>
  onChange: () => Promise<void>
  setMessage: (m: Msg) => void
}) {
  const [kind, setKind] = useState<'todos' | 'ingreso' | 'gasto'>('todos')
  const [month, setMonth] = useState(monthStart().slice(0, 7))
  const [category, setCategory] = useState('')
  const [division, setDivision] = useState('')
  const [confirm, setConfirm] = useState<string | null>(null)
  const [audit, setAudit] = useState<Array<{ id: number; action: string; actor: string | null; details: Record<string, unknown>; created_at: string }>>([])
  const fullFilters = teamFlag(usage, 'comprobantes')
  const auditOn = teamFlag(usage, 'auditoria')

  useEffect(() => {
    if (!supabase || !auditOn) return
    supabase
      .from('team_finance_audit')
      .select('id, action, actor, details, created_at')
      .eq('team_id', teamId)
      .order('created_at', { ascending: false })
      .limit(30)
      .then(({ data }) => setAudit((data ?? []) as typeof audit))
  }, [teamId, auditOn, movements.length])

  const list = movements.filter((m) => m.occurred_on.startsWith(month) && (kind === 'todos' || m.kind === kind) && (!category || m.category === category) && (!division || m.division_id === division))
  const divName = (id: string | null) => divisions.find((d) => d.id === id)?.name ?? '—'

  async function remove(id: string) {
    if (!supabase) return
    const { error } = await supabase.from('team_finance_movements').delete().eq('id', id)
    if (error) return setMessage({ tone: 'danger', text: error.message })
    setConfirm(null)
    setMessage({ tone: 'success', text: 'Movimiento eliminado.' })
    await onChange()
  }

  return {
    kind,
    setKind,
    month,
    setMonth,
    category,
    setCategory,
    division,
    setDivision,
    confirm,
    setConfirm,
    audit,
    setAudit,
    fullFilters,
    auditOn,
    list,
    divName,
    remove,
  }
}
