'use client'

import { ArrowLeft, Shield } from 'lucide-react'
import { useParams } from 'next/navigation'
import { TeamView } from '../../../../Components/mi-equipo/team-view/team-view'
import { ButtonLink, EmptyState } from '../../../../Components/mi-equipo/ui'
import { useMyTeams } from '../../../../Components/mi-equipo/use-my-teams'

// Vista de un equipo de la persona: reúne lo que le toca según todos sus cargos en él.
export default function MyTeamPage() {
  const params = useParams<{ id: string }>()
  const { teams, loading, error } = useMyTeams()
  const team = teams.find((item) => item.id === params?.id) ?? null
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
        {team && <TeamView team={team} />}
      </div>
    </main>
  )
}
