'use client'

import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase'
import { Card, CardHeader } from '../../mi-equipo/ui'
import { money, monthName, monthStart, shortDate, totals, uploadFile, Movement } from '../finance-shared'
import { downloadPeriodReport, type ReportPeriod } from './resumen-report'
import { teamFlag } from '../team-plan/utils'
import { Kpis } from './kpis'
import { Msg, Usage } from './types'
import { ResumenSponsorsCard, SponsorForm, SponsorRow } from './resumen-sponsors-card'
import { ResumenMovementsCard } from './resumen-movements-card'
import { ResumenInfoCards } from './resumen-info-cards'

// Patrocinios: oculto por ahora (Edwin, 2026-11-26). Cambiar a true para volver a mostrarlo.
const SHOW_SPONSORS = false

export function Resumen({
  teamId,
  teamName,
  usage,
  monthMovs,
  seasonMovs,
  movements,
  names,
  onChange,
  setMessage,
}: {
  teamId: string
  teamName: string
  usage: Usage
  monthMovs: Movement[]
  seasonMovs: Movement[]
  movements: Movement[]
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
  const logoOn = teamFlag(usage, 'logo_reportes')
  const [teamLogo, setTeamLogo] = useState<string | null>(null)
  // Años con movimientos (más el actual) para el selector de reportes.
  const years = [...new Set([new Date().getFullYear(), ...movements.map((m) => Number(m.occurred_on.slice(0, 4)))])].sort((a, b) => b - a)
  const sponsorsOn = teamFlag(usage, 'patrocinios')

  useEffect(() => {
    if (!supabase) return
    supabase
      .from('teams')
      .select('logo_url')
      .eq('id', teamId)
      .maybeSingle()
      .then(({ data }) => setTeamLogo((data as { logo_url: string | null } | null)?.logo_url ?? null))
    supabase.rpc('team_fee_board', { p_team: teamId, p_month: monthStart() }).then(({ data }) => {
      const rows = (data ?? []) as Array<{ status: string }>
      setFees({ paid: rows.filter((r) => r.status === 'pagado').length, total: rows.filter((r) => r.status !== 'exento').length })
    })
    if (SHOW_SPONSORS && sponsorsOn)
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

  // El reporte se abre en el mismo clic (si no, el navegador bloquea la ventana), así que el escudo se carga antes.
  function report(period: ReportPeriod) {
    downloadPeriodReport(movements, period, { name: teamName, logoUrl: logoOn ? teamLogo : null })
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
          <ResumenInfoCards usage={usage} reportsOn={reportsOn} onReport={report} years={years} />
          {SHOW_SPONSORS && (
            <ResumenSponsorsCard
              sponsorsOn={sponsorsOn}
              sponsors={sponsors}
              sponsorForm={sponsorForm}
              setSponsorForm={setSponsorForm}
              saveSponsor={saveSponsor}
            />
          )}
        </div>
      </div>
    </>
  )
}
