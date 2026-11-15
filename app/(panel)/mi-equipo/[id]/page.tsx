'use client'

import { ArrowLeft, Shield } from 'lucide-react'
import { useParams } from 'next/navigation'
import { useState } from 'react'
import { TeamView } from '../../../../Components/mi-equipo/team-view/team-view'
import { TeamTab, teamTabs } from '../../../../Components/mi-equipo/team-view/team-view-tabs'
import { ButtonLink, EmptyState } from '../../../../Components/mi-equipo/ui'
import { useMyTeams } from '../../../../Components/mi-equipo/use-my-teams'

// Pestaña pedida en la URL (?tab=plantilla); sin ella, o si no existe, abre el Resumen.
function initialTab(): TeamTab {
  if (typeof window === 'undefined') return 'resumen'
  const requested = new URLSearchParams(window.location.search).get('tab') as TeamTab | null
  return requested && teamTabs.includes(requested) ? requested : 'resumen'
}

// Vista de un equipo de la persona: reúne lo que le toca según todos sus cargos en él.
export default function MyTeamPage() {
  const params = useParams<{ id: string }>()
  const { teams, loading, error } = useMyTeams()
  const [tab, setTab] = useState<TeamTab>(initialTab)
  const team = teams.find((item) => item.id === params?.id) ?? null

  // La pestaña queda en la URL para volver a ella o compartirla, sin recargar la página.
  function changeTab(next: TeamTab) {
    setTab(next)
    const url = new URL(window.location.href)
    if (next === 'resumen') url.searchParams.delete('tab')
    else url.searchParams.set('tab', next)
    window.history.replaceState(null, '', url)
  }

  return (
    <main className="ax-v2 min-h-screen bg-transparent text-[var(--ax-text)] lg:ml-64">
      <div className="mx-auto max-w-[1184px] space-y-5 px-4 pb-16 pt-5 sm:px-8 sm:pt-8 lg:px-10">
        <ButtonLink href="/mi-equipo" variant="ghost" size="sm">
          <ArrowLeft size={16} aria-hidden="true" />
          Mis equipos
        </ButtonLink>
        {loading && <p className="text-sm text-[var(--ax-muted)]">Cargando equipo…</p>}
        {!loading && error && (
          <p role="alert" className="text-sm text-[var(--ax-danger-text)]">
            {error}
          </p>
        )}
        {!loading && !error && !team && <EmptyState icon={Shield} title="Equipo no encontrado" description="No perteneces a este equipo o ya no existe." />}
        {team && <TeamView team={team} tab={tab} onTab={changeTab} />}
      </div>
    </main>
  )
}
