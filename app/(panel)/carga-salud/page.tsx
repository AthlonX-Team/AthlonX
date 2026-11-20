'use client'

import { useEffect, useState } from 'react'
import { AccountContext } from '../../../lib/account-contexts/types'
import { loadAccountContexts } from '../../../lib/account-contexts/utils'
import { supabase } from '../../../lib/supabase'
import { Search, Users } from 'lucide-react'
import { ButtonLink, EmptyState, PageHeader, Segment, SkeletonRows } from '../../../Components/mi-equipo/ui'
import { PersonaShell } from '../../../Components/persona/persona-ui'
import { AthleteSurveys } from '../../../Components/persona/athlete-surveys'
import { CoachLoad } from '../../../Components/persona/coach-load'
import { InjuriesPanel } from '../../../Components/persona/injuries-panel/injuries-panel/injuries-panel'
import { TeamHealth } from '../../../Components/persona/team-health'

type Tab = 'lesiones' | 'encuestas' | 'carga' | 'equipo'

// Carga y salud, por rol.
// · Cualquier persona: Mis lesiones (el historial es personal y no depende de un equipo).
// · Atleta: responder encuestas.
// · Entrenador: Carga del equipo (resumen de carga, crear encuestas y ver respuestas). Sin Mis lesiones salvo que también sea atleta.
// · Entrenador, médico y fisioterapeuta: Lesiones del equipo.
export default function LoadHealthPage() {
  const [contexts, setContexts] = useState<AccountContext[]>([])
  const [tab, setTab] = useState<Tab | null>(null)
  const [loaded, setLoaded] = useState(false)
  // Equipos donde la persona ve la salud: entrenador, owner, médico o fisioterapeuta (igual que is_team_staff).
  const [healthTeamIds, setHealthTeamIds] = useState<Set<string>>(new Set())

  useEffect(() => {
    void (async () => {
      if (!supabase) return setLoaded(true)
      const { data } = await supabase.auth.getUser()
      if (!data.user) return setLoaded(true)
      setContexts((await loadAccountContexts(data.user.id)).filter((c) => c.contextType === 'team' && c.teamId))
      const { data: memberships } = await supabase
        .from('team_user_memberships')
        .select('team_id, role, staff_position_code')
        .eq('user_id', data.user.id)
        .eq('status', 'active')
      const allowed = (memberships ?? []).filter((m) => ['entrenador', 'owner'].includes(m.role) || ['medico', 'fisioterapeuta'].includes(m.staff_position_code ?? ''))
      setHealthTeamIds(new Set(allowed.map((m) => m.team_id as string)))
      setLoaded(true)
    })()
  }, [])

  const athleteTeams = contexts.filter((c) => c.role === 'atleta')
  const coachTeams = contexts.filter((c) => c.role === 'entrenador')
  const staffTeams = contexts.filter((c) => (c.role === 'entrenador' || c.role === 'staff') && healthTeamIds.has(c.teamId ?? ''))
  const tabs: Array<{ key: Tab; label: string }> = [
    { key: 'lesiones' as Tab, label: 'Mis lesiones' },
    ...(athleteTeams.length ? [{ key: 'encuestas' as Tab, label: 'Encuestas' }] : []),
    ...(coachTeams.length ? [{ key: 'carga' as Tab, label: 'Carga del equipo' }] : []),
    ...(staffTeams.length ? [{ key: 'equipo' as Tab, label: 'Lesiones del equipo' }] : []),
  ]
  const current = tab && tabs.some((t) => t.key === tab) ? tab : (tabs[0]?.key ?? null)
  const noTeam = loaded && contexts.length === 0

  return (
    <PersonaShell>
      <PageHeader title="Carga y salud" description="Tu historial de lesiones y tus encuestas. El cuerpo técnico ve lo que tú compartes." />
      {!loaded ? (
        <SkeletonRows />
      ) : (
        <>
          {tabs.length > 1 && (
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Secciones">
              {tabs.map((t) => (
                <Segment key={t.key} active={current === t.key} label={t.label} onClick={() => setTab(t.key)} />
              ))}
            </div>
          )}
          {noTeam && (
            <EmptyState
              icon={Users}
              title="Encuestas y carga del equipo"
              description="Aparecen cuando te unes a un equipo. Busca tu equipo o pide a tu entrenador que te invite. Mientras, puedes llevar aquí tu historial de lesiones."
              action={
                <ButtonLink href="/busqueda" variant="secondary" icon={Search}>
                  Buscar equipo
                </ButtonLink>
              }
            />
          )}
        </>
      )}
      {loaded && current === 'lesiones' && <InjuriesPanel />}
      {current === 'encuestas' && <AthleteSurveys />}
      {current === 'carga' && <CoachLoad teams={coachTeams} />}
      {current === 'equipo' && <TeamHealth teams={staffTeams} />}
    </PersonaShell>
  )
}
