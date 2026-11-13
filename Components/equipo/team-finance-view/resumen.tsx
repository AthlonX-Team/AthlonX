'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase'
import { Button, ButtonLink, Card, CardHeader, FieldLabel, inputClass } from '../../mi-equipo/ui';
import { Chip, LimitMeter, LockedFeature, downloadCsv, printReport } from '../../organizacion/plan-ui'
import { accountBalances, money, monthName, monthStart, openFile, shortDate, totals, uploadFile, FinanceAccount, Movement } from '../finance-shared';
import { teamFlag } from '../team-plan';
import { Cuotas } from './cuotas';
import { Kpis } from './kpis';
import { Row } from './row';
import { Msg, Usage } from './types';

export function Resumen({ teamId, teamName, usage, accounts, monthMovs, seasonMovs, names, onChange, setMessage }: { teamId: string; teamName: string; usage: Usage; accounts: FinanceAccount[]; monthMovs: Movement[]; seasonMovs: Movement[]; names: Record<string, string>; onChange: () => Promise<void>; setMessage: (m: Msg) => void }) {
  const month = totals(monthMovs)
  const season = totals(seasonMovs)
  const balances = accountBalances(accounts, seasonMovs)
  const [fees, setFees] = useState<{ paid: number; total: number }>({ paid: 0, total: 0 })
  const [newAccount, setNewAccount] = useState('')
  const [transfer, setTransfer] = useState<{ from: string; to: string; amount: string } | null>(null)
  const [sponsors, setSponsors] = useState<Array<{ id: string; name: string; amount: number; period: string; ends_on: string | null; contract_path: string | null }>>([])
  const [sponsorForm, setSponsorForm] = useState<{ name: string; amount: string; period: string; ends: string; file: File | null } | null>(null)
  const reportsOn = teamFlag(usage, 'reportes')
  const sponsorsOn = teamFlag(usage, 'patrocinios')

  useEffect(() => {
    if (!supabase) return
    supabase.rpc('team_fee_board', { p_team: teamId, p_month: monthStart() }).then(({ data }) => {
      const rows = (data ?? []) as Array<{ status: string }>
      setFees({ paid: rows.filter((r) => r.status === 'pagado').length, total: rows.filter((r) => r.status !== 'exento').length })
    })
    if (sponsorsOn) supabase.from('team_finance_sponsors').select('*').eq('team_id', teamId).order('created_at').then(({ data }) => setSponsors((data ?? []) as typeof sponsors))
  }, [teamId, sponsorsOn])

  async function addAccount() {
    if (!supabase || !newAccount.trim()) return
    const { error } = await supabase.from('team_finance_accounts').insert({ team_id: teamId, name: newAccount.trim() })
    if (error) return setMessage({ tone: 'danger', text: error.message })
    setNewAccount(''); await onChange()
  }
  async function doTransfer() {
    if (!supabase || !transfer) return
    const value = Number(transfer.amount)
    const from = accounts.find((a) => a.id === transfer.from)?.name, to = accounts.find((a) => a.id === transfer.to)?.name
    const { error } = await supabase.from('team_finance_movements').insert({ team_id: teamId, kind: 'transferencia', amount: value, account_id: transfer.from, to_account_id: transfer.to, concept: `Transferencia de ${from} a ${to}` })
    if (error) return setMessage({ tone: 'danger', text: error.message })
    setTransfer(null); setMessage({ tone: 'success', text: 'Transferencia registrada.' }); await onChange()
  }
  async function saveSponsor() {
    if (!supabase || !sponsorForm) return
    try {
      const contract_path = sponsorForm.file ? await uploadFile(teamId, 'contratos', sponsorForm.file) : null
      const { error } = await supabase.from('team_finance_sponsors').insert({ team_id: teamId, name: sponsorForm.name.trim(), amount: Number(sponsorForm.amount) || 0, period: sponsorForm.period, ends_on: sponsorForm.ends || null, contract_path })
      if (error) throw new Error(error.message)
      setSponsorForm(null)
      const { data } = await supabase.from('team_finance_sponsors').select('*').eq('team_id', teamId).order('created_at'); setSponsors((data ?? []) as typeof sponsors)
    } catch (err) { setMessage({ tone: 'danger', text: (err as Error).message }) }
  }
  function report(pdf: boolean) {
    const byCat = new Map<string, { ing: number; gas: number }>()
    for (const m of seasonMovs) { if (m.kind === 'transferencia') continue; const k = m.category ?? 'Otros'; const v = byCat.get(k) ?? { ing: 0, gas: 0 }; if (m.kind === 'ingreso') v.ing += m.amount; else v.gas += m.amount; byCat.set(k, v) }
    const header = ['Categoría', 'Ingresos', 'Gastos', 'Neto']
    const rows = [...byCat.entries()].map(([k, v]) => [k, money(v.ing), money(v.gas), money(v.ing - v.gas)])
    rows.push(['Total', money(season.ingresos), money(season.gastos), money(season.saldo)])
    if (pdf) printReport(`Estado de resultados · ${teamName}`, header, rows); else downloadCsv('estado-de-resultados.csv', header, rows)
  }
  const daysLeft = (d: string | null) => d ? Math.ceil((new Date(`${d}T12:00:00`).getTime() - Date.now()) / 86400000) : null

  return (
    <>
      <Kpis items={[[`Ingresos de ${monthName(monthStart()).toLowerCase()}`, money(month.ingresos)], [`Gastos de ${monthName(monthStart()).toLowerCase()}`, money(month.gastos)], ['Saldo del mes', money(month.saldo)], ['Cuotas cobradas', `${fees.paid} de ${fees.total}`]]} />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-6">
          <Card className="flex flex-col gap-3">
            <CardHeader id="saldo" title="Saldo del año" />
            <p className="font-display text-[56px] leading-none text-[var(--ax-text)]">{money(season.saldo)}</p>
            {usage?.season && <p className="text-[13px] text-[var(--ax-muted)]">Del {shortDate(usage.season.starts_on)} al {shortDate(usage.season.ends_on)}</p>}
          </Card>
          <Card className="flex flex-col gap-3">
            <CardHeader id="ultimos" title="Últimos movimientos" />
            {seasonMovs.length === 0 && <p className="text-sm text-[var(--ax-muted)]">Todavía no hay movimientos.</p>}
            {seasonMovs.slice(0, 5).map((m) => (
              <Row key={m.id} title={m.concept} sub={`${shortDate(m.occurred_on)} · ${m.category ?? 'Transferencia'} · Registró ${names[m.created_by ?? ''] ?? '—'}`}
                chip={<Chip tone={m.kind === 'ingreso' ? 'accent' : m.kind === 'gasto' ? 'orange' : 'blue'}>{m.kind === 'ingreso' ? 'Ingreso' : m.kind === 'gasto' ? 'Gasto' : 'Transferencia'}</Chip>}
                right={<><span className="text-[13px] font-semibold tabular-nums text-[var(--ax-text)]">{m.kind === 'gasto' ? '−' : m.kind === 'ingreso' ? '+' : ''}{money(m.amount)}</span>{m.receipt_path && <Button size="sm" variant="secondary" onClick={() => void openFile(m.receipt_path!)}>Comprobante</Button>}</>} />
            ))}
            <div><ButtonLink href="/finanzas?tab=movimientos" variant="secondary">Ver todos los movimientos</ButtonLink></div>
          </Card>
        </div>
        <div className="flex flex-col gap-6">
          <Card className="flex flex-col gap-3">
            <CardHeader id="cajas" title="Cajas" />
            {accounts.length === 0 && <p className="text-sm text-[var(--ax-muted)]">Crea cajas como caja chica, banco o efectivo.</p>}
            {accounts.map((a) => <div key={a.id} className="flex justify-between text-sm"><span className="text-[var(--ax-text)]">{a.name}</span><span className="font-semibold tabular-nums text-[var(--ax-text)]">{money(balances.get(a.id))}</span></div>)}
            <div className="flex gap-2"><input className={inputClass} value={newAccount} onChange={(e) => setNewAccount(e.target.value)} placeholder="Nueva caja" /><Button variant="secondary" onClick={() => void addAccount()}>Crear</Button></div>
            {accounts.length >= 2 && !transfer && <div><Button variant="secondary" onClick={() => setTransfer({ from: accounts[0].id, to: accounts[1].id, amount: '' })}>Transferir entre cajas</Button></div>}
            {transfer && (
              <div className="flex flex-col gap-2.5 rounded-[14px] border border-[var(--ax-line)] p-3">
                <select className={inputClass} value={transfer.from} onChange={(e) => setTransfer({ ...transfer, from: e.target.value })}>{accounts.map((a) => <option key={a.id} value={a.id}>Desde {a.name}</option>)}</select>
                <select className={inputClass} value={transfer.to} onChange={(e) => setTransfer({ ...transfer, to: e.target.value })}>{accounts.map((a) => <option key={a.id} value={a.id}>Hacia {a.name}</option>)}</select>
                <input className={inputClass} inputMode="decimal" value={transfer.amount} onChange={(e) => setTransfer({ ...transfer, amount: e.target.value })} placeholder="Monto" />
                <div className="flex gap-2"><Button variant="secondary" onClick={() => setTransfer(null)}>Cancelar</Button><Button variant="primary" onClick={() => void doTransfer()}>Transferir</Button></div>
              </div>
            )}
          </Card>
          <Card className="flex flex-col gap-3">
            <CardHeader id="tesoreros" title="Tesoreros" />
            {usage && <LimitMeter label="Personas con acceso" used={usage.usage?.tesoreros ?? 0} limit={usage.limits?.tesoreros ?? null} />}
            <p className="text-[13px] text-[var(--ax-muted)]">Acceden el propietario, los directivos y las personas con permiso de tesorero. Se asignan en <Link className="font-semibold text-[var(--ax-accent-text)]" href="/mi-perfil?seccion=roles">Mi perfil › Roles</Link>.</p>
          </Card>
          <Card className="flex flex-col gap-3">
            <CardHeader id="reportes" title="Reportes" />
            {!reportsOn ? <LockedFeature label="Estado de resultados en PDF y CSV" /> : (
              <>
                <p className="text-[13px] text-[var(--ax-muted)]">Estado de resultados del año, con el logotipo del equipo.</p>
                <div className="flex flex-wrap gap-2.5"><Button variant="secondary" onClick={() => report(true)}>Descargar PDF</Button><Button variant="secondary" onClick={() => report(false)}>Descargar CSV</Button></div>
              </>
            )}
          </Card>
          <Card className="flex flex-col gap-3">
            <CardHeader id="patrocinios" title="Patrocinios" />
            {!sponsorsOn ? <LockedFeature label="Patrocinios como ingresos" /> : (
              <>
                {sponsors.map((s) => { const left = daysLeft(s.ends_on); return (
                  <Row key={s.id} title={s.name} sub={`${money(s.amount)} ${s.period === 'mensual' ? 'al mes' : s.period === 'anual' ? 'al año' : 'único'}${s.ends_on ? ` · vence el ${shortDate(s.ends_on)}` : ''}`}
                    chip={left !== null && left <= 30 ? <Chip tone="orange">{left < 0 ? 'Vencido' : `Vence en ${left} días`}</Chip> : <Chip tone="accent">Vigente</Chip>}
                    right={s.contract_path && <Button size="sm" variant="secondary" onClick={() => void openFile(s.contract_path!)}>Contrato</Button>} />
                ) })}
                {sponsorForm ? (
                  <div className="flex flex-col gap-2.5 rounded-[14px] border border-[var(--ax-line)] p-3">
                    <input className={inputClass} placeholder="Nombre" value={sponsorForm.name} onChange={(e) => setSponsorForm({ ...sponsorForm, name: e.target.value })} />
                    <input className={inputClass} placeholder="Monto" inputMode="decimal" value={sponsorForm.amount} onChange={(e) => setSponsorForm({ ...sponsorForm, amount: e.target.value })} />
                    <select className={inputClass} value={sponsorForm.period} onChange={(e) => setSponsorForm({ ...sponsorForm, period: e.target.value })}><option value="mensual">Mensual</option><option value="anual">Anual</option><option value="unico">Pago único</option></select>
                    <label className="block"><FieldLabel>Vence</FieldLabel><input type="date" className={inputClass} value={sponsorForm.ends} onChange={(e) => setSponsorForm({ ...sponsorForm, ends: e.target.value })} /></label>
                    <label className="block"><FieldLabel>Contrato (opcional)</FieldLabel><input type="file" accept="application/pdf,image/*" onChange={(e) => setSponsorForm({ ...sponsorForm, file: e.target.files?.[0] ?? null })} className="text-sm" /></label>
                    <div className="flex gap-2"><Button variant="secondary" onClick={() => setSponsorForm(null)}>Cancelar</Button><Button variant="primary" disabled={!sponsorForm.name.trim()} onClick={() => void saveSponsor()}>Guardar</Button></div>
                  </div>
                ) : <div><Button variant="secondary" onClick={() => setSponsorForm({ name: '', amount: '', period: 'mensual', ends: '', file: null })}>Agregar patrocinador</Button></div>}
              </>
            )}
          </Card>
          <Card className="flex flex-col gap-3">
            <CardHeader id="cobro" title="Cobro en línea" />
            <p className="text-[13px] text-[var(--ax-muted)]">Cobro de cuotas con tarjeta o transferencia.</p>
            <div><Chip tone="violet">Próximamente</Chip></div>
          </Card>
        </div>
      </div>
    </>
  )
}
