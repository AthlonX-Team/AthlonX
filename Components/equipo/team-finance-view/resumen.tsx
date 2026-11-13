'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase'
import { Card, CardHeader } from '../../mi-equipo/ui'
import { Chip } from '../../organizacion/plan-ui/chip'
import { accountBalances, money, monthName, monthStart, shortDate, totals, uploadFile, FinanceAccount, Movement } from '../finance-shared'
import { downloadSeasonReport } from './resumen-report'
import { teamFlag } from '../team-plan/utils'
import { Kpis } from './kpis'
import { Msg, Usage } from './types'
import { ResumenCajasCard } from './resumen-cajas-card'
import { ResumenSponsorsCard, SponsorForm, SponsorRow } from './resumen-sponsors-card'
import { ResumenMovementsCard } from './resumen-movements-card'
import { ResumenInfoCards } from './resumen-info-cards'

export function Resumen({
  teamId,
  teamName,
  usage,
  accounts,
  monthMovs,
  seasonMovs,
  names,
  onChange,
  setMessage,
}: {
  teamId: string
  teamName: string
  usage: Usage
  accounts: FinanceAccount[]
  monthMovs: Movement[]
  seasonMovs: Movement[]
  names: Record<string, string>
  onChange: () => Promise<void>
  setMessage: (m: Msg) => void
}) {
  const month = totals(monthMovs)
  const season = totals(seasonMovs)
  const balances = accountBalances(accounts, seasonMovs)
  const [fees, setFees] = useState<{ paid: number; total: number }>({ paid: 0, total: 0 })
  const [newAccount, setNewAccount] = useState('')
  const [transfer, setTransfer] = useState<{ from: string; to: string; amount: string } | null>(null)
  const [sponsors, setSponsors] = useState<SponsorRow[]>([])
  const [sponsorForm, setSponsorForm] = useState<SponsorForm | null>(null)
  const reportsOn = teamFlag(usage, 'reportes')
  const sponsorsOn = teamFlag(usage, 'patrocinios')

  useEffect(() => {
    if (!supabase) return
    supabase.rpc('team_fee_board', { p_team: teamId, p_month: monthStart() }).then(({ data }) => {
      const rows = (data ?? []) as Array<{ status: string }>
      setFees({ paid: rows.filter((r) => r.status === 'pagado').length, total: rows.filter((r) => r.status !== 'exento').length })
    })
    if (sponsorsOn)
      supabase
        .from('team_finance_sponsors')
        .select('*')
        .eq('team_id', teamId)
        .order('created_at')
        .then(({ data }) => setSponsors((data ?? []) as SponsorRow[]))
  }, [teamId, sponsorsOn])

  async function addAccount() {
    if (!supabase || !newAccount.trim()) return
    const { error } = await supabase.from('team_finance_accounts').insert({ team_id: teamId, name: newAccount.trim() })
    if (error) return setMessage({ tone: 'danger', text: error.message })
    setNewAccount('')
    await onChange()
  }

  async function doTransfer() {
    if (!supabase || !transfer) return
    const value = Number(transfer.amount)
    const from = accounts.find((a) => a.id === transfer.from)?.name
    const to = accounts.find((a) => a.id === transfer.to)?.name
    const { error } = await supabase.from('team_finance_movements').insert({
      team_id: teamId,
      kind: 'transferencia',
      amount: value,
      account_id: transfer.from,
      to_account_id: transfer.to,
      concept: `Transferencia de ${from} a ${to}`,
    })
    if (error) return setMessage({ tone: 'danger', text: error.message })
    setTransfer(null)
    setMessage({ tone: 'success', text: 'Transferencia registrada.' })
    await onChange()
  }

  async function saveSponsor() {
    if (!supabase || !sponsorForm) return
    try {
      const contract_path = sponsorForm.file ? await uploadFile(teamId, 'contratos', sponsorForm.file) : null
      const { error } = await supabase.from('team_finance_sponsors').insert({
        team_id: teamId,
        name: sponsorForm.name.trim(),
        amount: Number(sponsorForm.amount) || 0,
        period: sponsorForm.period,
        ends_on: sponsorForm.ends || null,
        contract_path,
      })
      if (error) throw new Error(error.message)
      setSponsorForm(null)
      const { data } = await supabase.from('team_finance_sponsors').select('*').eq('team_id', teamId).order('created_at')
      setSponsors((data ?? []) as SponsorRow[])
    } catch (err) {
      setMessage({ tone: 'danger', text: (err as Error).message })
    }
  }

  function report(pdf: boolean) {
    downloadSeasonReport(seasonMovs, season, teamName, pdf)
  }

  return (
    <>
      <Kpis
        items={[
          [`Ingresos de ${monthName(monthStart()).toLowerCase()}`, money(month.ingresos)],
          [`Gastos de ${monthName(monthStart()).toLowerCase()}`, money(month.gastos)],
          ['Saldo del mes', money(month.saldo)],
          ['Cuotas cobradas', `${fees.paid} de ${fees.total}`],
        ]}
      />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-6">
          <Card className="flex flex-col gap-3">
            <CardHeader id="saldo" title="Saldo del año" />
            <p className="font-display text-[56px] leading-none text-[var(--ax-text)]">{money(season.saldo)}</p>
            {usage?.season && (
              <p className="text-[13px] text-[var(--ax-muted)]">
                Del {shortDate(usage.season.starts_on)} al {shortDate(usage.season.ends_on)}
              </p>
            )}
          </Card>
          <ResumenMovementsCard seasonMovs={seasonMovs} names={names} />
        </div>
        <div className="flex flex-col gap-6">
          <ResumenCajasCard
            accounts={accounts}
            balances={balances}
            newAccount={newAccount}
            setNewAccount={setNewAccount}
            addAccount={addAccount}
            transfer={transfer}
            setTransfer={setTransfer}
            doTransfer={doTransfer}
          />
          <ResumenInfoCards usage={usage} reportsOn={reportsOn} onReport={report} />
          <ResumenSponsorsCard
            sponsorsOn={sponsorsOn}
            sponsors={sponsors}
            sponsorForm={sponsorForm}
            setSponsorForm={setSponsorForm}
            saveSponsor={saveSponsor}
          />
          <Card className="flex flex-col gap-3">
            <CardHeader id="cobro" title="Cobro en línea" />
            <p className="text-[13px] text-[var(--ax-muted)]">Cobro de cuotas con tarjeta o transferencia.</p>
            <div>
              <Chip tone="violet">Próximamente</Chip>
            </div>
          </Card>
        </div>
      </div>
    </>
  )
}
