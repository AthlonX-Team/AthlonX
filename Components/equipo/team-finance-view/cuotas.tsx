'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase'
import { FieldLabel, inputClass } from '../../mi-equipo/ui'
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
      })
      if (movError) setMessage({ tone: 'danger', text: `Cuota marcada, pero el ingreso no se registró: ${movError.message}` })
      else setMessage({ tone: 'success', text: 'Cuota marcada como pagada y registrada como ingreso.' })
    }
    await load()
    await onChange()
  }

  async function saveFee(divisionId: string | null, value: string) {
    if (!supabase) return
    const { error } = await supabase
      .from('team_fee_settings')
      .upsert({ team_id: teamId, division_id: divisionId, amount: Number(value) || 0 }, { onConflict: 'team_id,division_id' })
    if (error) return setMessage({ tone: 'danger', text: error.message })
    setMessage({ tone: 'success', text: 'Cuota guardada.' })
    await load()
  }

  async function toggleReminders(value: boolean) {
    if (!supabase) return
    setReminders(value)
    const { error } = await supabase.from('teams').update({ fee_reminders_enabled: value }).eq('id', teamId)
    if (error) {
      setReminders(!value)
      setMessage({ tone: 'danger', text: error.message })
    }
  }

  const counted = rows.filter((r) => r.status !== 'exento')
  const paid = rows.filter((r) => r.status === 'pagado')
  const limit = usage?.limits?.jugadores_cuota ?? null

  return (
    <>
      <div className="flex items-end gap-3">
        <label className="block">
          <FieldLabel>Mes</FieldLabel>
          <input type="month" className={`${inputClass} w-auto`} value={month} onChange={(e) => setMonth(e.target.value)} />
        </label>
      </div>
      <Kpis
        items={[
          ['Cuotas al día', `${paid.length} de ${counted.length}`],
          ['Pendientes', String(rows.filter((r) => r.status === 'pendiente').length)],
          [`Cobrado en ${monthName(monthDate).toLowerCase()}`, money(paid.reduce((s, r) => s + r.fee, 0))],
          ['Exentos', String(rows.filter((r) => r.status === 'exento').length)],
        ]}
      />
      <CuotasTable rows={rows} monthDate={monthDate} usage={usage} limit={limit} setStatus={(row, status) => void setStatus(row, status)} />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <CuotasAmounts
          general={general}
          setGeneral={setGeneral}
          perDivision={perDivision}
          setPerDivision={setPerDivision}
          byDivision={byDivision}
          divisions={divisions}
          onSave={(divisionId, value) => void saveFee(divisionId, value)}
        />
        <div className="flex flex-col gap-6">
          <CuotasSideCards reminders={reminders} toggleReminders={(value) => void toggleReminders(value)} />
        </div>
      </div>
    </>
  )
}
