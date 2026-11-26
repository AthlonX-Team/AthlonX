'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase'
import { Card, CardHeader } from '../../mi-equipo/ui'
import { Chip } from '../../organizacion/plan-ui/chip'
import { money, monthName, monthStart, shortDate, totals, uploadFile, Movement } from '../finance-shared'
import { downloadSeasonReport } from './resumen-report'
import { teamFlag } from '../team-plan/utils'
import { Kpis } from './kpis'
import { Msg, Usage } from './types'
import { ResumenSponsorsCard, SponsorForm, SponsorRow } from './resumen-sponsors-card'
import { ResumenMovementsCard } from './resumen-movements-card'
import { ResumenInfoCards } from './resumen-info-cards'

export function Resumen({
  teamId,
  teamName,
  usage,
  monthMovs,
  seasonMovs,
  names,
  onChange,
  setMessage,
}: {
  teamId: string
  teamName: string
  usage: Usage
  monthMovs: Movement[]
  seasonMovs: Movement[]
  names: Record<string, string>
  onChange: () => Promise<void>
  setMessage: (m: Msg) => void
}) {
  const month = totals(monthMovs)
  const season = totals(seasonMovs)
  const [fees, setFees] = useState<{ paid: number; total: number }>({ paid: 0, total: 0 })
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
