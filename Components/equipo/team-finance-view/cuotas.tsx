'use client'

import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase'
import { Button, Card, CardHeader, FieldLabel, Segment, inputClass } from '../../mi-equipo/ui';
import { Chip } from '../../organizacion/plan-ui/chip';
import { LimitMeter } from '../../organizacion/plan-ui/limit-meter';
import { LockedFeature } from '../../organizacion/plan-ui/locked-feature';
import { money, monthName, monthStart, Division } from '../finance-shared';
import { teamFlag } from '../team-plan/utils';
import { Kpis } from './kpis';
import { FeeRow, Msg, Usage } from './types';

export function Cuotas({ teamId, usage, divisions, onChange, setMessage }: { teamId: string; usage: Usage; divisions: Division[]; onChange: () => Promise<void>; setMessage: (m: Msg) => void }) {
  const [month, setMonth] = useState(monthStart().slice(0, 7))
  const [rows, setRows] = useState<FeeRow[]>([])
  const [general, setGeneral] = useState('')
  const [perDivision, setPerDivision] = useState<Record<string, string>>({})
  const [reminders, setReminders] = useState(true)
  const byDivision = teamFlag(usage, 'cuota_por_division')
  const monthDate = `${month}-01`

  async function load() {
    if (!supabase) return
    const { data } = await supabase.rpc('team_fee_board', { p_team: teamId, p_month: monthDate })
    setRows(((data ?? []) as FeeRow[]).map((r) => ({ ...r, fee: Number(r.fee) })))
    const { data: settings } = await supabase.from('team_fee_settings').select('division_id, amount').eq('team_id', teamId)
    const s = (settings ?? []) as Array<{ division_id: string | null; amount: number }>
    setGeneral(String(s.find((x) => !x.division_id)?.amount ?? ''))
    setPerDivision(Object.fromEntries(s.filter((x) => x.division_id).map((x) => [x.division_id!, String(x.amount)])))
    const { data: t } = await supabase.from('teams').select('fee_reminders_enabled').eq('id', teamId).maybeSingle()
    setReminders((t as { fee_reminders_enabled?: boolean } | null)?.fee_reminders_enabled ?? true)
  }
  useEffect(() => { void load() }, [teamId, month])

  async function setStatus(row: FeeRow, status: FeeRow['status']) {
    if (!supabase) return
    const { error } = await supabase.from('team_fee_payments').upsert({ team_id: teamId, user_id: row.user_id, month: monthDate, status, amount: row.fee }, { onConflict: 'team_id,user_id,month' })
    if (error) return setMessage({ tone: 'danger', text: error.message })
    if (status === 'pagado' && row.fee > 0) {
      const { error: movError } = await supabase.from('team_finance_movements').insert({ team_id: teamId, kind: 'ingreso', amount: row.fee, category: 'Cuotas', concept: `Cuota de ${monthName(monthDate).toLowerCase()} · ${row.player_name}`, division_id: row.division_id, occurred_on: new Date().toISOString().slice(0, 10) })
      if (movError) setMessage({ tone: 'danger', text: `Cuota marcada, pero el ingreso no se registró: ${movError.message}` })
      else setMessage({ tone: 'success', text: 'Cuota marcada como pagada y registrada como ingreso.' })
    }
    await load(); await onChange()
  }
  async function saveFee(divisionId: string | null, value: string) {
    if (!supabase) return
    const { error } = await supabase.from('team_fee_settings').upsert({ team_id: teamId, division_id: divisionId, amount: Number(value) || 0 }, { onConflict: 'team_id,division_id' })
    if (error) return setMessage({ tone: 'danger', text: error.message })
    setMessage({ tone: 'success', text: 'Cuota guardada.' }); await load()
  }
  async function toggleReminders(value: boolean) {
    if (!supabase) return
    setReminders(value)
    const { error } = await supabase.from('teams').update({ fee_reminders_enabled: value }).eq('id', teamId)
    if (error) { setReminders(!value); setMessage({ tone: 'danger', text: error.message }) }
  }

  const counted = rows.filter((r) => r.status !== 'exento')
  const paid = rows.filter((r) => r.status === 'pagado')
  const limit = usage?.limits?.jugadores_cuota ?? null

  return (
    <>
      <div className="flex items-end gap-3"><label className="block"><FieldLabel>Mes</FieldLabel><input type="month" className={`${inputClass} w-auto`} value={month} onChange={(e) => setMonth(e.target.value)} /></label></div>
      <Kpis items={[['Cuotas al día', `${paid.length} de ${counted.length}`], ['Pendientes', String(rows.filter((r) => r.status === 'pendiente').length)], [`Cobrado en ${monthName(monthDate).toLowerCase()}`, money(paid.reduce((s, r) => s + r.fee, 0))], ['Exentos', String(rows.filter((r) => r.status === 'exento').length)]]} />
      <Card className="flex flex-col gap-4">
        <CardHeader id="cuotas" title={`Cuotas de ${monthName(monthDate).toLowerCase()}`} />
        {limit !== null && usage && <LimitMeter label="Jugadores con cuota" used={Math.min(rows.length, usage.usage?.jugadores_cuota ?? 0)} limit={limit} />}
        {rows.length === 0 ? <p className="text-sm text-[var(--ax-muted)]">Los jugadores del equipo con cuenta en AthlonX aparecen aquí.</p> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead><tr className="border-b border-[var(--ax-line)] text-[11px] uppercase tracking-[.12em] text-[var(--ax-muted)]">{['Jugador', 'División', 'Cuota', 'Estado', 'Meses pendientes'].map((h) => <th key={h} className="py-3 pr-3 font-semibold">{h}</th>)}</tr></thead>
              <tbody>{rows.map((r) => (
                <tr key={r.user_id} className="border-b border-[var(--ax-line)] last:border-0">
                  <td className="py-3 pr-3 font-semibold">{r.player_name}</td>
                  <td className="py-3 pr-3 text-[var(--ax-text-secondary)]">{r.division_name ?? '—'}</td>
                  <td className="py-3 pr-3 tabular-nums">{money(r.fee)}</td>
                  <td className="py-3 pr-3"><div className="flex gap-1.5">{(['pagado', 'pendiente', 'exento'] as const).map((s) => <Segment key={s} active={r.status === s} label={s === 'pagado' ? 'Pagado' : s === 'pendiente' ? 'Pendiente' : 'Exento'} onClick={() => r.status !== s && void setStatus(r, s)} />)}</div></td>
                  <td className="py-3 pr-3 tabular-nums">{r.status === 'exento' ? '—' : r.pending_months}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </Card>
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card className="flex flex-col gap-3">
          <CardHeader id="monto" title="Cuota del equipo" />
          <div className="flex gap-2"><input className={inputClass} inputMode="decimal" value={general} onChange={(e) => setGeneral(e.target.value)} placeholder="Monto mensual" /><Button variant="secondary" onClick={() => void saveFee(null, general)}>Guardar</Button></div>
          <CardHeader id="por-division" title="Cuota por división" />
          {!byDivision ? <LockedFeature label="Monto distinto por división" /> : divisions.length === 0 ? <p className="text-sm text-[var(--ax-muted)]">El equipo no tiene divisiones.</p> : divisions.map((d) => (
            <div key={d.id} className="flex items-center gap-2"><span className="w-32 shrink-0 text-sm text-[var(--ax-text)]">{d.name}</span><input className={inputClass} inputMode="decimal" value={perDivision[d.id] ?? ''} onChange={(e) => setPerDivision({ ...perDivision, [d.id]: e.target.value })} placeholder="Usa la cuota del equipo" /><Button variant="secondary" onClick={() => void saveFee(d.id, perDivision[d.id] ?? '')}>Guardar</Button></div>
          ))}
        </Card>
        <div className="flex flex-col gap-6">
          <Card className="flex flex-col gap-3">
            <CardHeader id="recordatorio" title="Recordatorio de cuota pendiente" />
            <label className="inline-flex cursor-pointer items-center gap-3 text-sm text-[var(--ax-text)]">
              <input type="checkbox" className="peer sr-only" checked={reminders} onChange={(e) => void toggleReminders(e.target.checked)} />
              <span className="relative h-6 w-11 rounded-full bg-[var(--ax-line-strong)] transition-colors after:absolute after:left-[3px] after:top-[3px] after:h-[18px] after:w-[18px] after:rounded-full after:bg-[var(--ax-text)] after:transition-transform peer-checked:bg-[var(--ax-accent)] peer-checked:after:translate-x-5 peer-checked:after:bg-[var(--ax-on-accent)]" aria-hidden="true" />
              {reminders ? 'Activado' : 'Desactivado'}
            </label>
            <p className="text-[13px] text-[var(--ax-muted)]">Se envía desde el día 5 de cada mes a quienes tienen la cuota pendiente. Cada jugador ve solo el estado de su cuota.</p>
          </Card>
          <Card className="flex flex-col gap-3">
            <CardHeader id="cobro-linea" title="Cobro en línea" />
            <p className="text-[13px] text-[var(--ax-muted)]">Cobro de cuotas con tarjeta o transferencia.</p>
            <div><Chip tone="violet">Próximamente</Chip></div>
          </Card>
        </div>
      </div>
    </>
  )
}
