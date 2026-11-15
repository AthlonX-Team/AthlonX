'use client'

import { useEffect, useState } from 'react'
import { AccountContext } from '../../../lib/account-contexts/types'
import { loadAccountContexts } from '../../../lib/account-contexts/utils'
import { supabase } from '../../../lib/supabase'
import { PageHeader, Segment } from '../../../Components/mi-equipo/ui'
import { PersonaShell } from '../../../Components/persona/persona-ui'
import { AthleteSurveys } from '../../../Components/persona/athlete-surveys'
import { CoachLoad } from '../../../Components/persona/coach-load'
import { InjuriesPanel } from '../../../Components/persona/injuries-panel/injuries-panel/injuries-panel'
import { TeamHealth } from '../../../Components/persona/team-health'

type Tab = 'lesiones' | 'encuestas' | 'carga' | 'equipo'

// Carga y salud, por rol.
// · Atleta: Mis lesiones y responder encuestas.
// · Entrenador: Carga del equipo (resumen de carga, crear encuestas y ver respuestas). Sin Mis lesiones salvo que también sea atleta.
// · Entrenador, médico y fisioterapeuta: Lesiones del equipo.
export default function LoadHealthPage() {
  const [contexts, setContexts] = useState<AccountContext[]>([])
  const [tab, setTab] = useState<Tab | null>(null)
  // Equipos donde la persona ve la salud: entrenador, owner, médico o fisioterapeuta (igual que is_team_staff).
  const [healthTeamIds, setHealthTeamIds] = useState<Set<string>>(new Set())

  useEffect(() => {
    void (async () => {
      if (!supabase) return
      const { data } = await supabase.auth.getUser()
      if (!data.user) return
      setContexts((await loadAccountContexts(data.user.id)).filter((c) => c.contextType === 'team' && c.teamId))
      const { data: memberships } = await supabase
        .from('team_user_memberships')
        .select('team_id, role, staff_position_code')
        .eq('user_id', data.user.id)
        .eq('status', 'active')
      const allowed = (memberships ?? []).filter((m) => ['entrenador', 'owner'].includes(m.role) || ['medico', 'fisioterapeuta'].includes(m.staff_position_code ?? ''))
      setHealthTeamIds(new Set(allowed.map((m) => m.team_id as string)))
    })()
  }, [])

  const athleteTeams = contexts.filter((c) => c.role === 'atleta')
  const coachTeams = contexts.filter((c) => c.role === 'entrenador')
  const staffTeams = contexts.filter((c) => (c.role === 'entrenador' || c.role === 'staff') && healthTeamIds.has(c.teamId ?? ''))
  const tabs: Array<{ key: Tab; label: string }> = [
    ...(athleteTeams.length ? [{ key: 'lesiones' as Tab, label: 'Mis lesiones' }] : []),
    ...(athleteTeams.length ? [{ key: 'encuestas' as Tab, label: 'Encuestas' }] : []),
    ...(coachTeams.length ? [{ key: 'carga' as Tab, label: 'Carga del equipo' }] : []),
    ...(staffTeams.length ? [{ key: 'equipo' as Tab, label: 'Lesiones del equipo' }] : []),
  ]
  const current = tab && tabs.some((t) => t.key === tab) ? tab : (tabs[0]?.key ?? null)

  return (
    <PersonaShell>
      <PageHeader title="Carga y salud" description="Tu historial de lesiones y tus encuestas. El cuerpo técnico ve lo que tú compartes." />
      {tabs.length > 0 && (
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Secciones">
          {tabs.map((t) => (
            <Segment key={t.key} active={current === t.key} label={t.label} onClick={() => setTab(t.key)} />
          ))}
        </div>
      )}
      {current === 'lesiones' && <InjuriesPanel />}
      {current === 'encuestas' && <AthleteSurveys />}
      {current === 'carga' && <CoachLoad teams={coachTeams} />}
      {current === 'equipo' && <TeamHealth teams={staffTeams} />}
    </PersonaShell>
  )
}
