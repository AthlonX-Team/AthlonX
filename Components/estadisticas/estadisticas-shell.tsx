'use client'

import { ReactNode, useState } from 'react'
import { Segment } from '../mi-equipo/ui'
import { FichaTab } from './ficha/ficha-tab'
import { TestsTab } from './tests/tests-tab'
import { useTeamWriteAccess } from './use-team-write-access'

type TabId = 'ficha' | 'partidos' | 'tests'

// Estadísticas de equipo: la ficha técnica va primero; luego las estadísticas de partidos y la gestión de tests.
export function EstadisticasShell({ teamId, partidos, teamPicker }: { teamId: string; partidos: ReactNode; teamPicker?: ReactNode }) {
  const [tab, setTab] = useState<TabId>('ficha')
  const { canManage } = useTeamWriteAccess(teamId)
  const tabs: Array<{ id: TabId; label: string }> = [
    { id: 'ficha', label: 'Ficha técnica' },
    { id: 'partidos', label: 'Partidos' },
    { id: 'tests', label: 'Tests' },
  ]
  return (
    <main className="ax-v2 min-h-screen bg-transparent text-[var(--ax-text)] lg:ml-64">
      <div className="mx-auto max-w-[1184px] space-y-5 px-4 pb-16 pt-5 sm:space-y-6 sm:px-8 sm:pt-8 lg:px-10">
        {teamPicker}
        <nav aria-label="Secciones de estadísticas" className="-mx-1 flex gap-2 overflow-x-auto px-1">
          {tabs.map((item) => (
            <Segment key={item.id} active={tab === item.id} label={item.label} onClick={() => setTab(item.id)} />
          ))}
        </nav>
        {tab === 'ficha' && <FichaTab teamId={teamId} canManage={canManage} />}
        {tab === 'partidos' && partidos}
        {tab === 'tests' && <TestsTab teamId={teamId} canManage={canManage} />}
      </div>
    </main>
  )
}
