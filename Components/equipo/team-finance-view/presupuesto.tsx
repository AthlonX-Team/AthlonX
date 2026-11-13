'use client'

import { Info } from 'lucide-react'
import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase'
import { Button, Card, CardHeader, Notice } from '../../mi-equipo/ui'
import { LimitMeter } from '../../organizacion/plan-ui/limit-meter'
import { money, Movement } from '../finance-shared'
import { teamFlag } from '../team-plan/utils'
import { BudgetDraft, PresupuestoForm } from './presupuesto-form'
import { PresupuestoAlerts } from './presupuesto-alerts'
import { Budget, Msg, Usage } from './types'

export function Presupuesto({
  teamId,
  usage,
  movements,
  categories,
  onChange,
  setMessage,
}: {
  teamId: string
  usage: Usage
  movements: Movement[]
  categories: string[]
  onChange: () => Promise<void>
  setMessage: (m: Msg) => void
}) {
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [form, setForm] = useState<BudgetDraft | null>(null)
  const alertsOn = teamFlag(usage, 'alertas_presupuesto')
  const limit = usage?.limits?.presupuestos ?? null

  async function load() {
    if (!supabase) return
    const { data } = await supabase
      .from('team_budgets')
      .select('id, name, starts_on, ends_on, is_active, team_budget_lines(category, amount)')
      .eq('team_id', teamId)
      .eq('is_active', true)
      .order('starts_on')
    setBudgets((data ?? []) as Budget[])
  }
  useEffect(() => {
    void load()
  }, [teamId])

  const spent = (b: Budget, category: string) =>
    movements
      .filter((m) => m.kind === 'gasto' && m.category === category && m.occurred_on >= b.starts_on && m.occurred_on <= b.ends_on)
      .reduce((s, m) => s + m.amount, 0)

  async function save() {
    if (!supabase || !form) return
    const { data, error } = await supabase
      .from('team_budgets')
      .insert({ team_id: teamId, name: form.name.trim(), starts_on: form.start, ends_on: form.end })
      .select('id')
      .single()
    if (error) return setMessage({ tone: 'danger', text: error.message })
    const lines = form.lines
      .filter((l) => l.category && Number(l.amount) > 0)
      .map((l) => ({ budget_id: (data as { id: string }).id, category: l.category, amount: Number(l.amount) }))
    if (lines.length) {
      const { error: lineError } = await supabase.from('team_budget_lines').insert(lines)
      if (lineError) setMessage({ tone: 'danger', text: lineError.message })
    }
    setForm(null)
    await load()
    await onChange()
  }

  async function archive(id: string) {
    if (!supabase) return
    const { error } = await supabase.from('team_budgets').update({ is_active: false }).eq('id', id)
    if (error) return setMessage({ tone: 'danger', text: error.message })
    await load()
    await onChange()
  }

  const full = limit !== null && budgets.length >= limit
  const alerts = budgets.flatMap((b) =>
    b.team_budget_lines.map((l) => ({ b, l, s: spent(b, l.category) })).filter((x) => Number(x.l.amount) > 0 && x.s >= Number(x.l.amount) * 0.9)
  )

  return (
    <>
      <Notice
        tone="neutral"
        icon={Info}
        action={
          !form && !full ? (
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                setForm({
                  name: '',
                  start: usage?.season?.starts_on ?? '',
                  end: usage?.season?.ends_on ?? '',
                  lines: [{ category: 'Arbitraje', amount: '' }],
                })
              }
            >
              + Nuevo presupuesto
            </Button>
          ) : undefined
        }
      >
        {limit === null ? 'Presupuestos sin límite.' : `Plan ${usage?.plan}: ${budgets.length} de ${limit} presupuesto${limit === 1 ? '' : 's'} activo${limit === 1 ? '' : 's'}.`}
      </Notice>
      {form && <PresupuestoForm form={form} setForm={setForm} categories={categories} onCancel={() => setForm(null)} onSave={() => void save()} />}
      {budgets.length === 0 && !form && (
        <Card>
          <p className="text-sm text-[var(--ax-muted)]">Todavía no hay presupuestos activos.</p>
        </Card>
      )}
      {budgets.map((b) => {
        const planned = b.team_budget_lines.reduce((s, l) => s + Number(l.amount), 0)
        const used = b.team_budget_lines.reduce((s, l) => s + spent(b, l.category), 0)
        return (
          <Card key={b.id} className="flex flex-col gap-3.5">
            <CardHeader id={`b-${b.id}`} title={b.name} actions={<Button size="sm" variant="ghost" onClick={() => void archive(b.id)}>Archivar</Button>} />
            <p className="text-[13px] text-[var(--ax-muted)]">
              Presupuestado {money(planned)} · Gastado {money(used)} · Disponible {money(planned - used)}
            </p>
            {b.team_budget_lines.map((l) => {
              const s = spent(b, l.category)
              return <LimitMeter key={l.category} label={l.category} used={Math.round(s)} limit={Math.round(Number(l.amount))} />
            })}
          </Card>
        )
      })}
      <PresupuestoAlerts alertsOn={alertsOn} alerts={alerts} />
    </>
  )
}
