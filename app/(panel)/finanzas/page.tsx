'use client'

import { Info } from 'lucide-react'
import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'
import { Notice } from '../../../Components/mi-equipo/ui'
import { useMyTeams } from '../../../Components/mi-equipo/use-my-teams'
import type { ActiveTeam } from '../../../Components/equipo/team-plan/types'
import { useActiveTeam, useTeamById } from '../../../Components/equipo/team-plan/utils'
import { TeamFinanceView } from '../../../Components/equipo/team-finance-view/team-finance-view'
import { type FinanceTab } from '../../../Components/equipo/team-finance-view/types'

// Presupuesto está oculto por ahora (Edwin, 2026-11-26): el componente y la tabla siguen, solo no se muestra.
const TABS: FinanceTab[] = ['resumen', 'movimientos', 'cuotas', 'estadisticas', 'yappy']

// Finanzas de un equipo: la cuenta de equipo ve las suyas; un directivo, las del equipo que abre (?equipo).
export default function FinancePage() {
  return (
    <Suspense fallback={<main className="ax-v2 min-h-screen lg:ml-64" />}>
      <FinanceRouter />
    </Suspense>
  )
}

function FinanceRouter() {
  const params = useSearchParams()
  const requested = params.get('tab') as FinanceTab | null
  const tab = requested && TABS.includes(requested) ? requested : 'resumen'
  const teamId = params.get('equipo')
  return teamId ? <DirectorFinance teamId={teamId} tab={tab} /> : <AccountFinance tab={tab} />
}

function AccountFinance({ tab }: { tab: FinanceTab }) {
  const ctx = useActiveTeam()
  return <FinanceOrNotice ctx={ctx} tab={tab} notice="Finanzas es de la cuenta de equipo y de sus directivos. Ábrelas desde tu equipo en Mi equipo." />
}

function DirectorFinance({ teamId, tab }: { teamId: string; tab: FinanceTab }) {
  const { teams, loading } = useMyTeams()
  const team = teams.find((item) => item.id === teamId && item.roles.includes('directivo')) ?? null
  const ctx = useTeamById(team ? team.id : null, team?.name ?? '')
  if (loading) return <main className="ax-v2 min-h-screen lg:ml-64" />
  return <FinanceOrNotice ctx={ctx} tab={tab} notice="Solo los directivos de este equipo pueden ver sus finanzas." />
}

function FinanceOrNotice({ ctx, tab, notice }: { ctx: ActiveTeam; tab: FinanceTab; notice: string }) {
  if (ctx.status === 'cargando') return <main className="ax-v2 min-h-screen lg:ml-64" />
  if (ctx.status !== 'listo')
    return (
      <main className="ax-v2 min-h-screen bg-transparent text-[var(--ax-text)] lg:ml-64">
        <div className="mx-auto max-w-[1184px] px-4 pt-8 sm:px-8 lg:px-10">
          <Notice tone="neutral" icon={Info}>
            {notice}
          </Notice>
        </div>
      </main>
    )
  return <TeamFinanceView ctx={ctx} tab={tab} />
}
