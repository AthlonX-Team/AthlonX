'use client'

import { Info } from 'lucide-react'
import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase'
import { Button, Card, CardHeader, FieldLabel, Notice, inputClass } from '../../mi-equipo/ui';
import { Chip } from '../../organizacion/plan-ui/chip';
import { LimitMeter } from '../../organizacion/plan-ui/limit-meter';
import { LockedFeature } from '../../organizacion/plan-ui/locked-feature';
import { money, Movement } from '../finance-shared';
import { teamFlag } from '../team-plan/utils';
import { Row } from './row';
import { Budget, Msg, Usage } from './types';

export function Presupuesto({ teamId, usage, movements, categories, onChange, setMessage }: { teamId: string; usage: Usage; movements: Movement[]; categories: string[]; onChange: () => Promise<void>; setMessage: (m: Msg) => void }) {
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [form, setForm] = useState<{ name: string; start: string; end: string; lines: Array<{ category: string; amount: string }> } | null>(null)
  const alertsOn = teamFlag(usage, 'alertas_presupuesto')
  const limit = usage?.limits?.presupuestos ?? null

  async function load() {
    if (!supabase) return
    const { data } = await supabase.from('team_budgets').select('id, name, starts_on, ends_on, is_active, team_budget_lines(category, amount)').eq('team_id', teamId).eq('is_active', true).order('starts_on')
    setBudgets((data ?? []) as Budget[])
  }
  useEffect(() => { void load() }, [teamId])

  const spent = (b: Budget, category: string) => movements.filter((m) => m.kind === 'gasto' && m.category === category && m.occurred_on >= b.starts_on && m.occurred_on <= b.ends_on).reduce((s, m) => s + m.amount, 0)

  async function save() {
    if (!supabase || !form) return
    const { data, error } = await supabase.from('team_budgets').insert({ team_id: teamId, name: form.name.trim(), starts_on: form.start, ends_on: form.end }).select('id').single()
    if (error) return setMessage({ tone: 'danger', text: error.message })
    const lines = form.lines.filter((l) => l.category && Number(l.amount) > 0).map((l) => ({ budget_id: (data as { id: string }).id, category: l.category, amount: Number(l.amount) }))
    if (lines.length) { const { error: lineError } = await supabase.from('team_budget_lines').insert(lines); if (lineError) setMessage({ tone: 'danger', text: lineError.message }) }
    setForm(null); await load(); await onChange()
  }
  async function archive(id: string) {
    if (!supabase) return
    const { error } = await supabase.from('team_budgets').update({ is_active: false }).eq('id', id)
    if (error) return setMessage({ tone: 'danger', text: error.message })
    await load(); await onChange()
  }

  const full = limit !== null && budgets.length >= limit
  const alerts = budgets.flatMap((b) => b.team_budget_lines.map((l) => ({ b, l, s: spent(b, l.category) })).filter((x) => Number(x.l.amount) > 0 && x.s >= Number(x.l.amount) * 0.9))

  return (
    <>
      <Notice tone="neutral" icon={Info} action={!form && !full ? <Button size="sm" variant="secondary" onClick={() => setForm({ name: '', start: usage?.season?.starts_on ?? '', end: usage?.season?.ends_on ?? '', lines: [{ category: 'Arbitraje', amount: '' }] })}>+ Nuevo presupuesto</Button> : undefined}>
        {limit === null ? 'Presupuestos sin límite.' : `Plan ${usage?.plan}: ${budgets.length} de ${limit} presupuesto${limit === 1 ? '' : 's'} activo${limit === 1 ? '' : 's'}.`}
      </Notice>
      {form && (
        <Card className="flex flex-col gap-4">
          <CardHeader id="nuevo-presupuesto" title="Nuevo presupuesto" actions={<Button variant="secondary" onClick={() => setForm(null)}>Cancelar</Button>} />
          <div className="grid gap-4 md:grid-cols-3">
            <label className="block"><FieldLabel>Nombre</FieldLabel><input className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Temporada 2026" /></label>
            <label className="block"><FieldLabel>Inicio</FieldLabel><input type="date" className={inputClass} value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} /></label>
            <label className="block"><FieldLabel>Fin</FieldLabel><input type="date" className={inputClass} value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} /></label>
          </div>
          {form.lines.map((l, i) => (
            <div key={i} className="flex gap-2">
              <select className={inputClass} value={l.category} onChange={(e) => setForm({ ...form, lines: form.lines.map((x, j) => j === i ? { ...x, category: e.target.value } : x) })}>{categories.map((c) => <option key={c} value={c}>{c}</option>)}</select>
              <input className={inputClass} inputMode="decimal" placeholder="Monto" value={l.amount} onChange={(e) => setForm({ ...form, lines: form.lines.map((x, j) => j === i ? { ...x, amount: e.target.value } : x) })} />
            </div>
          ))}
          <div className="flex gap-2"><Button variant="secondary" onClick={() => setForm({ ...form, lines: [...form.lines, { category: categories[0], amount: '' }] })}>+ Categoría</Button><Button variant="primary" disabled={!form.name.trim() || !form.start || !form.end} onClick={() => void save()}>Guardar presupuesto</Button></div>
        </Card>
      )}
      {budgets.length === 0 && !form && <Card><p className="text-sm text-[var(--ax-muted)]">Todavía no hay presupuestos activos.</p></Card>}
      {budgets.map((b) => {
        const planned = b.team_budget_lines.reduce((s, l) => s + Number(l.amount), 0)
        const used = b.team_budget_lines.reduce((s, l) => s + spent(b, l.category), 0)
        return (
          <Card key={b.id} className="flex flex-col gap-3.5">
            <CardHeader id={`b-${b.id}`} title={b.name} actions={<Button size="sm" variant="ghost" onClick={() => void archive(b.id)}>Archivar</Button>} />
            <p className="text-[13px] text-[var(--ax-muted)]">Presupuestado {money(planned)} · Gastado {money(used)} · Disponible {money(planned - used)}</p>
            {b.team_budget_lines.map((l) => { const s = spent(b, l.category); return <LimitMeter key={l.category} label={l.category} used={Math.round(s)} limit={Math.round(Number(l.amount))} /> })}
          </Card>
        )
      })}
      <Card className="flex flex-col gap-3">
        <CardHeader id="alertas" title="Alertas de presupuesto" />
        {!alertsOn ? <LockedFeature label="Aviso cuando un gasto supera lo presupuestado" plan="Élite" /> : alerts.length === 0 ? <p className="text-sm text-[var(--ax-muted)]">Ninguna categoría pasa del 90 % de su presupuesto.</p> : alerts.map(({ b, l, s }) => (
          <Row key={`${b.id}-${l.category}`} title={`${l.category} llegó al ${Math.round((100 * s) / Number(l.amount))} % del presupuesto`} sub={b.name} chip={<Chip tone="orange">Alerta</Chip>} />
        ))}
      </Card>
    </>
  )
}
