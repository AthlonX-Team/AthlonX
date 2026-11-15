'use client'

import { MyOrganizations } from '../../../Components/mi-equipo/my-organizations'
import { MyTeamsList } from '../../../Components/mi-equipo/my-teams-list'
import { useMyTeams } from '../../../Components/mi-equipo/use-my-teams'
import { PageHeader } from '../../../Components/mi-equipo/ui'

// Mi equipo: todos los equipos de la persona con sus cargos, sin cambiar de vista por rol.
export default function MyTeamsPage() {
  const { teams, loading, error } = useMyTeams()
  return (
    <main className="ax-v2 min-h-screen bg-transparent text-[var(--ax-text)] lg:ml-64">
      <div className="mx-auto max-w-[1184px] space-y-5 px-4 pb-16 pt-5 sm:space-y-6 sm:px-8 sm:pt-8 lg:px-10">
        <PageHeader title="Mi equipo" description="Tus equipos y tus cargos en cada uno. Elige un equipo para abrirlo." />
        {loading && <p className="text-sm text-[var(--ax-muted)]">Cargando equipos…</p>}
        {!loading && error && (
          <p role="alert" className="text-sm text-[var(--ax-danger-text)]">
            {error}
          </p>
        )}
        {!loading && !error && <MyTeamsList teams={teams} />}
        <MyOrganizations />
      </div>
    </main>
  )
}
