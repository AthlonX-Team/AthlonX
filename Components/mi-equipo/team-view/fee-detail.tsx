'use client'

import { AlertTriangle, CalendarClock, Check, CircleSlash, Receipt, Wallet } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from '../../../lib/supabase'
import { Badge, Card, CardHeader, EmptyState, Notice, Segment, SkeletonRows } from '../ui'
import type { BadgeTone } from '../ui/types'
import { YappyPay } from './yappy-pay'

type FeeStatus = 'pagado' | 'pendiente' | 'exento' | 'sin_cobro'
type FeeMonth = { month: string; status: FeeStatus; amount: number | null; method: 'yappy' | 'equipo' | null; reference: string | null; paid_at: string | null; updated_at: string | null }
type FeeHistory = { fee: number; current_month: string; joined: string; months: FeeMonth[] }
type Filter = 'todos' | 'pagado' | 'pendiente' | 'exento'

const months = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
const statusInfo: Record<FeeStatus, { label: string; tone: BadgeTone }> = {
  pagado: { label: 'Pagada', tone: 'success' },
  pendiente: { label: 'Pendiente', tone: 'warning' },
  exento: { label: 'Exonerada', tone: 'neutral' },
  sin_cobro: { label: 'Sin cobro', tone: 'neutral' },
}

function monthLabel(value: string) {
  const [year, month] = value.split('-').map(Number)
  return `${months[month - 1]} ${year}`
}

function dayLabel(value: string) {
  return new Intl.DateTimeFormat('es-PA', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'America/Panama' }).format(new Date(value))
}

const money = (value: number) => `$${value.toFixed(2)}`

// Explica cada mes en una línea: cómo y cuándo se pagó, o por qué no hay cobro.
function detailOf(row: FeeMonth, current: string) {
  if (row.status === 'pagado') {
    const when = row.paid_at ? ` · ${dayLabel(row.paid_at)}` : ''
    return row.method === 'yappy' ? `Pagada con Yappy${when}${row.reference ? ` · Ref. ${row.reference}` : ''}` : `Registrada por el equipo${when}`
  }
  if (row.status === 'exento') return 'El equipo te exoneró de este mes. No debes pagarlo.'
  if (row.status === 'pendiente') return row.month === current ? 'Cuota del mes en curso' : 'Mes vencido sin pagar'
  return 'El equipo no registró cobro este mes'
}

function Stat({ icon: Icon, label, value, note, tone }: { icon: typeof Wallet; label: string; value: string; note: string; tone: 'accent' | 'warning' | 'muted' }) {
  const color = tone === 'accent' ? 'text-[var(--ax-accent-text)]' : tone === 'warning' ? 'text-[var(--ax-warning-text)]' : 'text-[var(--ax-muted)]'
  return (
    <div className="min-w-0 rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] p-3 sm:p-4">
      <p className={`flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[.1em] sm:text-xs sm:tracking-[.14em] ${color}`}>
        <Icon size={14} aria-hidden="true" className="hidden shrink-0 sm:block" />
        {label}
      </p>
      <p className="mt-2 font-display text-[26px] leading-none tabular-nums text-[var(--ax-text)] sm:text-[34px]">{value}</p>
      <p className="mt-1.5 text-[13px] text-[var(--ax-muted)]">{note}</p>
    </div>
  )
}

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`

// Pestaña Mi cuota: el mes actual con su pago, el resumen de lo pagado, lo pendiente y lo exonerado, y el historial mes por mes.
export function FeeDetail({ teamId }: { teamId: string }) {
  const [history, setHistory] = useState<FeeHistory | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<Filter>('todos')

  const load = useCallback(async () => {
    if (!supabase) return
    const { data, error: rpcError } = await supabase.rpc('team_my_fee_history', { p_team: teamId })
    if (rpcError) setError(rpcError.message)
    else setHistory(data as FeeHistory)
  }, [teamId])

  useEffect(() => {
    void load()
  }, [load])

  const summary = useMemo(() => {
    const rows = history?.months ?? []
    const of = (status: FeeStatus) => rows.filter((row) => row.status === status)
    const sum = (list: FeeMonth[]) => list.reduce((total, row) => total + Number(row.amount ?? 0), 0)
    const paid = of('pagado')
    const pending = of('pendiente')
    return { paid, pending, exempt: of('exento'), paidTotal: sum(paid), pendingTotal: sum(pending) }
  }, [history])

  if (error) return <Notice tone="danger" icon={AlertTriangle}>{error}</Notice>
  if (!history)
    return (
      <Card>
        <SkeletonRows count={4} />
      </Card>
    )

  const current = history.months.find((row) => row.month === history.current_month)
  const visible = filter === 'todos' ? history.months : history.months.filter((row) => row.status === filter)
  const overdue = summary.pending.filter((row) => row.month !== history.current_month)

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start">
      <div className="min-w-0 space-y-5">
        <Card labelledBy="cuota-mes" className="space-y-4">
          <CardHeader id="cuota-mes" title="Este mes" subtitle={`Cuota de ${monthLabel(history.current_month)}`} actions={current && <Badge tone={statusInfo[current.status].tone}>{statusInfo[current.status].label}</Badge>} />
          <div>
            <p className="font-display text-[56px] leading-none tabular-nums">{money(current?.status === 'exento' ? 0 : Number(current?.amount ?? history.fee))}</p>
            <p className="mt-1.5 text-[13px] text-[var(--ax-muted)]">Cuota mensual del equipo: {money(Number(history.fee))}</p>
          </div>
          {current && <p className="text-sm text-[var(--ax-text-secondary)]">{detailOf(current, history.current_month)}</p>}
          {summary.pending.length > 0 && <YappyPay teamId={teamId} onPaid={() => void load()} />}
        </Card>

        {overdue.length > 0 && (
          <Notice tone="warning" icon={CalendarClock}>
            Tienes {plural(overdue.length, 'mes vencido', 'meses vencidos')} sin pagar: {overdue.map((row) => monthLabel(row.month)).join(', ')}. Habla con tu equipo si ya pagaste en efectivo.
          </Notice>
        )}

        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          <Stat icon={Check} tone="accent" label="Pagado" value={money(summary.paidTotal)} note={plural(summary.paid.length, 'mes', 'meses')} />
          <Stat icon={Wallet} tone="warning" label="Pendiente" value={money(summary.pendingTotal)} note={plural(summary.pending.length, 'mes', 'meses')} />
          <Stat icon={CircleSlash} tone="muted" label="Exonerado" value={String(summary.exempt.length)} note={summary.exempt.length === 1 ? 'mes' : 'meses'} />
        </div>
      </div>

      <Card labelledBy="cuota-historial" className="min-w-0 space-y-4">
        <CardHeader id="cuota-historial" title="Historial" subtitle={`Desde ${monthLabel(history.joined)}, mes por mes`} />
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          <Segment active={filter === 'todos'} label="Todos" count={history.months.length} onClick={() => setFilter('todos')} />
          <Segment active={filter === 'pagado'} label="Pagadas" count={summary.paid.length} onClick={() => setFilter('pagado')} />
          <Segment active={filter === 'pendiente'} label="Pendientes" count={summary.pending.length} onClick={() => setFilter('pendiente')} />
          <Segment active={filter === 'exento'} label="Exoneradas" count={summary.exempt.length} onClick={() => setFilter('exento')} />
        </div>
        {visible.length ? (
          <ul className="divide-y divide-[var(--ax-line)] rounded-[14px] border border-[var(--ax-line)]">
            {visible.map((row) => (
              <li key={row.month} className="flex items-center justify-between gap-4 px-4 py-3.5">
                <div className="min-w-0">
                  <p className="font-semibold capitalize text-[var(--ax-text)]">{monthLabel(row.month)}</p>
                  <p className="mt-0.5 break-words text-[13px] text-[var(--ax-muted)]">{detailOf(row, history.current_month)}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <span className={`tabular-nums font-semibold ${row.status === 'exento' || row.status === 'sin_cobro' ? 'text-[var(--ax-muted)] line-through decoration-1' : 'text-[var(--ax-text)]'}`}>
                    {row.status === 'sin_cobro' ? '—' : money(row.status === 'exento' ? Number(history.fee) : Number(row.amount ?? 0))}
                  </span>
                  <Badge tone={statusInfo[row.status].tone}>{statusInfo[row.status].label}</Badge>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={Receipt} title="Nada por aquí" description="No tienes cuotas con este estado." />
        )}
      </Card>
    </div>
  )
}
