'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase'
import { FieldLabel, inputClass } from '../../mi-equipo/ui'
import { MonthField } from '../../mi-perfil/ui'
import { money, monthName, monthStart, Division } from '../finance-shared'
import { teamFlag } from '../team-plan/utils'
import { Kpis } from './kpis'
import { CuotasAmounts, CuotasSideCards } from './cuotas-settings'
import { CuotasTable } from './cuotas-table'
import { FeeRow, Msg, Usage } from './types'

export function Cuotas({ teamId, usage, divisions, onChange, setMessage }: { teamId: string; usage: Usage; divisions: Division[]; onChange: () => Promise<void>; setMessage: (m: Msg) => void }) {
  const [month, setMonth] = useState(monthStart().slice(0, 7))
  const [rows, setRows] = useState<FeeRow[]>([])
  const [general, setGeneral] = useState('')
  const [perDivision, setPerDivision] = useState<Record<string, string>>({})
  const [reminders, setReminders] = useState(true)
  const [reminderDay, setReminderDay] = useState(5)
  const byDivision = teamFlag(usage, 'cuota_por_division')
  const monthDate = `${month}-01`

  async function load() {
    if (!supabase) return
    const { data } = await supabase.rpc('team_fee_board', { p_team: teamId, p_month: monthDate })
    const board = ((data ?? []) as FeeRow[]).map((r) => ({ ...r, fee: Number(r.fee) }))
    // Foto de perfil de cada jugador, para mostrarla junto a su nombre.
    const ids = board.map((r) => r.user_id)
    const { data: profiles } = ids.length ? await supabase.from('profiles').select('id, avatar_url').in('id', ids) : { data: [] }
    const avatars = new Map(((profiles ?? []) as Array<{ id: string; avatar_url: string | null }>).map((p) => [p.id, p.avatar_url]))
    setRows(board.map((r) => ({ ...r, avatar_url: avatars.get(r.user_id) ?? null })))
    const { data: settings } = await supabase.from('team_fee_settings').select('division_id, amount').eq('team_id', teamId)
    const s = (settings ?? []) as Array<{ division_id: string | null; amount: number }>
    setGeneral(String(s.find((x) => !x.division_id)?.amount ?? ''))
    setPerDivision(Object.fromEntries(s.filter((x) => x.division_id).map((x) => [x.division_id!, String(x.amount)])))
    const { data: t } = await supabase.from('teams').select('fee_reminders_enabled, fee_reminder_day').eq('id', teamId).maybeSingle()
    const team = t as { fee_reminders_enabled?: boolean; fee_reminder_day?: number } | null
    setReminders(team?.fee_reminders_enabled ?? true)
    setReminderDay(team?.fee_reminder_day ?? 5)
  }
  useEffect(() => {
    void load()
  }, [teamId, month])

  async function setStatus(row: FeeRow, status: FeeRow['status']) {
    if (!supabase) return
    const { error } = await supabase
      .from('team_fee_payments')
      .upsert({ team_id: teamId, user_id: row.user_id, month: monthDate, status, amount: row.fee }, { onConflict: 'team_id,user_id,month' })
    if (error) return setMessage({ tone: 'danger', text: error.message })
    if (status === 'pagado' && row.fee > 0) {
      const { error: movError } = await supabase.from('team_finance_movements').insert({
        team_id: teamId,
        kind: 'ingreso',
        amount: row.fee,
        category: 'Cuotas',
        concept: `Cuota de ${monthName(monthDate).toLowerCase()} · ${row.player_name}`,
        division_id: row.division_id,
        occurred_on: new Date().toISOString().slice(0, 10),
        // El ingreso queda enlazado a la cuota: si deja de estar pagada, la base de datos lo quita.
        fee_user_id: row.user_id,
        fee_month: monthDate,
      })
      if (movError) setMessage({ tone: 'danger', text: `Cuota marcada, pero el ingreso no se registró: ${movError.message}` })
      else setMessage({ tone: 'success', text: 'Cuota marcada como pagada y registrada como ingreso.' })
    } else if (row.status === 'pagado') {
      setMessage({ tone: 'success', text: `Cuota actualizada. Se quitó de Finanzas el ingreso de ${row.player_name}.` })
    }
    await load()
    await onChange()
  }

  // Guarda el monto. Una división sin monto vuelve a usar la cuota del equipo (se borra su fila, no se guarda $0).
  async function saveFee(divisionId: string | null, value: string) {
    if (!supabase) return false
    const { error } =
      divisionId && value === ''
        ? await supabase.from('team_fee_settings').delete().eq('team_id', teamId).eq('division_id', divisionId)
        : await supabase.from('team_fee_settings').upsert({ team_id: teamId, division_id: divisionId, amount: Number(value) }, { onConflict: 'team_id,division_id' })
    if (error) {
      setMessage({ tone: 'danger', text: error.message })
      return false
    }
    setMessage({ tone: 'success', text: 'Cuota guardada.' })
    await load()
    return true
  }

  // Recordatorio: se guarda con la función de la base, que valida el acceso a finanzas.
  async function saveReminders(enabled: boolean, day: number) {
    if (!supabase) return
    const before = { reminders, reminderDay }
    setReminders(enabled)
    setReminderDay(day)
    const { error } = await supabase.rpc('team_set_fee_reminders', { p_team: teamId, p_enabled: enabled, p_day: day })
    if (error) {
      setReminders(before.reminders)
      setReminderDay(before.reminderDay)
      setMessage({ tone: 'danger', text: error.message })
    } else setMessage({ tone: 'success', text: enabled ? `Recordatorio guardado: día ${day} de cada mes.` : 'Recordatorio desactivado.' })
  }

  const counted = rows.filter((r) => r.status !== 'exento')
  const paid = rows.filter((r) => r.status === 'pagado')
  const limit = usage?.limits?.jugadores_cuota ?? null

  return (
    <>
      <MonthField label="Mes" value={month} onChange={setMonth} className="max-w-[280px]" />
      <Kpis
        items={[
          ['Pagadas (sin exentos)', `${paid.length} de ${counted.length}`],
          ['Pendientes', String(rows.filter((r) => r.status === 'pendiente').length)],
          [`Cobrado en ${monthName(monthDate).toLowerCase()}`, money(paid.reduce((s, r) => s + r.fee, 0))],
          ['Exentos', String(rows.filter((r) => r.status === 'exento').length)],
        ]}
      />
      <CuotasTable rows={rows} monthDate={monthDate} usage={usage} limit={limit} setStatus={(row, status) => void setStatus(row, status)} />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <CuotasAmounts
          general={general}
          perDivision={perDivision}
          byDivision={byDivision}
          divisions={divisions}
          onSave={saveFee}
        />
        <div className="flex flex-col gap-6">
          <CuotasSideCards reminders={reminders} day={reminderDay} onChange={(enabled, day) => void saveReminders(enabled, day)} />
        </div>
      </div>
    </>
  )
}
