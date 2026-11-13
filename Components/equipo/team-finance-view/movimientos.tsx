'use client'

import { Button, Card, CardHeader, Segment, inputClass } from '../../mi-equipo/ui'
import { Chip } from '../../organizacion/plan-ui/chip'
import { LockedFeature } from '../../organizacion/plan-ui/locked-feature'
import { money, monthName, openFile, shortDate, Division, Movement } from '../finance-shared';
import { Row } from './row'
import { Msg, Usage } from './types'
import { useMovimientos } from './use-movimientos';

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
  const {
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
  } = useMovimientos({ teamId, usage, movements, divisions, categories, names, onChange, setMessage })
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
