'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase'
import { Button, Card, CardHeader, Segment, inputClass } from '../../mi-equipo/ui'
import { Chip } from '../../organizacion/plan-ui/chip'
import { LockedFeature } from '../../organizacion/plan-ui/locked-feature'
import { money, monthName, monthStart, openFile, shortDate, Division, Movement } from '../finance-shared'
import { teamFlag } from '../team-plan/utils'
import { Row } from './row'
import { Msg, Usage } from './types'

export function Movimientos({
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

  return (
    <>
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex gap-2">
          {(
            [
              ['todos', 'Todos'],
              ['ingreso', 'Ingresos'],
              ['gasto', 'Gastos'],
            ] as const
          ).map(([id, label]) => (
            <Segment key={id} active={kind === id} label={label} onClick={() => setKind(id)} />
          ))}
        </div>
        <input type="month" className={`${inputClass} w-auto`} value={month} onChange={(e) => setMonth(e.target.value)} aria-label="Mes" />
        {fullFilters && (
          <select className={`${inputClass} w-auto`} value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Categoría">
            <option value="">Categoría: todas</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        )}
        {fullFilters && (
          <select className={`${inputClass} w-auto`} value={division} onChange={(e) => setDivision(e.target.value)} aria-label="División">
            <option value="">División: todas</option>
            {divisions.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        )}
      </div>
      <Card>
        <CardHeader id="lista" title={`Movimientos de ${monthName(`${month}-01`).toLowerCase()}`} />
        {list.length === 0 ? (
          <p className="mt-4 text-sm text-[var(--ax-muted)]">No hay movimientos con estos filtros.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--ax-line)] text-[11px] uppercase tracking-[.12em] text-[var(--ax-muted)]">
                  {['Fecha', 'Concepto', 'Categoría', 'División', 'Monto', 'Registró', 'Comprobante', ''].map((h) => (
                    <th key={h} className="py-3 pr-3 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {list.map((m) => (
                  <tr key={m.id} className="border-b border-[var(--ax-line)] last:border-0">
                    <td className="py-3 pr-3 font-semibold">{shortDate(m.occurred_on)}</td>
                    <td className="py-3 pr-3">{m.concept}</td>
                    <td className="py-3 pr-3 text-[var(--ax-text-secondary)]">{m.category ?? 'Transferencia'}</td>
                    <td className="py-3 pr-3 text-[var(--ax-text-secondary)]">{divName(m.division_id)}</td>
                    <td className="py-3 pr-3 font-semibold tabular-nums">
                      {m.kind === 'gasto' ? '−' : m.kind === 'ingreso' ? '+' : ''}
                      {money(m.amount)}
                    </td>
                    <td className="py-3 pr-3 text-[var(--ax-text-secondary)]">{names[m.created_by ?? ''] ?? '—'}</td>
                    <td className="py-3 pr-3">
                      {m.receipt_path ? (
                        <button type="button" className="font-semibold text-[var(--ax-accent-text)]" onClick={() => void openFile(m.receipt_path!)}>
                          Ver
                        </button>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="py-3 text-right">
                      {confirm === m.id ? (
                        <span className="inline-flex gap-2">
                          <Button size="sm" variant="secondary" onClick={() => setConfirm(null)}>
                            No
                          </Button>
                          <Button size="sm" variant="danger" onClick={() => void remove(m.id)}>
                            Eliminar
                          </Button>
                        </span>
                      ) : (
                        <Button size="sm" variant="ghost" onClick={() => setConfirm(m.id)}>
                          Eliminar
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <Card className="flex flex-col gap-3">
        <CardHeader id="auditoria" title="Registro de cambios" />
        {!auditOn ? (
          <LockedFeature label="Quién creó, editó o eliminó cada movimiento" plan="Élite" />
        ) : audit.length === 0 ? (
          <p className="text-sm text-[var(--ax-muted)]">Sin cambios registrados.</p>
        ) : (
          audit.map((a) => (
            <Row
              key={a.id}
              title={`${names[a.actor ?? ''] ?? 'Alguien'} ${a.action === 'creado' ? 'creó' : a.action === 'editado' ? 'editó' : 'eliminó'} «${String(a.details?.concept ?? '')}»`}
              sub={`${new Date(a.created_at).toLocaleString('es-PA', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} · Monto: ${money(a.details?.amount as number)}`}
              chip={
                <Chip tone={a.action === 'creado' ? 'accent' : a.action === 'editado' ? 'blue' : 'orange'}>{a.action === 'creado' ? 'Creado' : a.action === 'editado' ? 'Editado' : 'Eliminado'}</Chip>
              }
            />
          ))
        )}
      </Card>
    </>
  )
}
