'use client'

import { useEffect, useState } from 'react'
import { AccountContext, loadAccountContexts } from '../../../lib/account-contexts'
import { supabase } from '../../../lib/supabase'
import { PageHeader, Segment } from '../../../Components/mi-equipo/ui'
import { PersonaShell } from '../../../Components/persona/persona-ui'
import { AthleteSurveys } from '../../../Components/persona/athlete-surveys'
import { CoachLoad } from '../../../Components/persona/coach-load'
import { InjuriesPanel } from '../../../Components/persona/injuries-panel'
import { TeamHealth } from '../../../Components/persona/team-health'

type Tab = 'lesiones' | 'esfuerzo' | 'carga' | 'equipo'

// Carga y salud. Atleta: lesiones y encuestas de esfuerzo. Cuerpo técnico (entrenador/owner): carga del equipo (Pro) y lesiones del equipo.
export default function LoadHealthPage() {
  const [contexts, setContexts] = useState<AccountContext[]>([])
  const [tab, setTab] = useState<Tab>('lesiones')

  useEffect(() => {
    void (async () => {
      if (!supabase) return
      const { data } = await supabase.auth.getUser()
      if (!data.user) return
      setContexts((await loadAccountContexts(data.user.id)).filter((c) => c.contextType === 'team' && c.teamId))
    })()
  }, [])

  const coachTeams = contexts.filter((c) => c.role === 'entrenador')
  const staffTeams = contexts.filter((c) => c.role === 'entrenador' || c.role === 'staff' || c.role === 'directivo')
  const tabs: Array<{ key: Tab; label: string }> = [
    { key: 'lesiones', label: 'Mis lesiones' },
    { key: 'esfuerzo', label: 'Mi encuesta' },
    ...(coachTeams.length ? [{ key: 'carga' as Tab, label: 'Carga del equipo' }] : []),
    ...(staffTeams.length ? [{ key: 'equipo' as Tab, label: 'Lesiones del equipo' }] : []),
  ]

  return (
    <PersonaShell>
      <PageHeader title="Carga y salud" description="Tu historial de lesiones y tu encuesta de esfuerzo. El cuerpo técnico ve lo que tú compartes." />
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Secciones">
        {tabs.map((t) => <Segment key={t.key} active={tab === t.key} label={t.label} onClick={() => setTab(t.key)} />)}
      </div>
      {tab === 'lesiones' && <InjuriesPanel />}
      {tab === 'esfuerzo' && <AthleteSurveys />}
      {tab === 'carga' && <CoachLoad teams={coachTeams} />}
      {tab === 'equipo' && <TeamHealth teams={staffTeams} />}
    </PersonaShell>
  )
}
