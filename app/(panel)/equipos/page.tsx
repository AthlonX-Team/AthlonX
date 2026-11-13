'use client'

import { Suspense, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { supabase } from '../../../lib/supabase'
import { loadOrganizationScope } from '../../../lib/organization-hierarchy'
import { useActiveOrganization } from '../../../Components/organizacion/plan-ui/utils'
import { OrgTeamsView } from '../../../Components/organizacion/org-teams-view/org-teams-view/org-teams-view'
import { OrgTournamentsView } from '../../../Components/organizacion/org-tournaments-view/org-tournaments-view/org-tournaments-view'
import { Discipline, Modality, Organization, Player, Team, TeamsFilterBar, TeamsRosterPanel } from './_components/teams-page-parts'
import { TeamsDirectory } from './_components/teams-directory'

// Cuenta de organización: Equipos y Torneos del rediseño, según su plan. Otras cuentas: directorio de equipos.
export default function TeamsPage() {
  return (
    <Suspense fallback={<main className="ax-v2 min-h-screen lg:ml-64" />}>
      <TeamsRouter />
    </Suspense>
  )
}

function TeamsRouter() {
  const org = useActiveOrganization()
  const view = useSearchParams().get('vista') === 'torneos' ? 'torneos' : 'equipos'
  if (org.status === 'cargando') return <main className="ax-v2 min-h-screen lg:ml-64" />
  if (org.status === 'lista') return view === 'torneos' ? <OrgTournamentsView org={org} /> : <OrgTeamsView org={org} />
  return <LegacyTeamsPage />
}

function LegacyTeamsPage() {
  const [organizations, setOrganizations] = useState<Organization[]>([])
  const [disciplines, setDisciplines] = useState<Discipline[]>([])
  const [modalities, setModalities] = useState<Modality[]>([])
  const [teams, setTeams] = useState<Team[]>([])
  const [players, setPlayers] = useState<Player[]>([])
  const [organizationId, setOrganizationId] = useState('')
  const [disciplineId, setDisciplineId] = useState('')
  const [modalityId, setModalityId] = useState('')
  const [selectedTeamId, setSelectedTeamId] = useState('')
  const [query, setQuery] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    async function loadBaseData() {
      if (!supabase) return
      const { data: userData } = await supabase.auth.getUser()
      if (!userData.user) return setMessage('Debes iniciar sesión para consultar los equipos.')
      const [{ data: contexts }, { data: memberships }, { data: sports }, { data: modalityRows }] = await Promise.all([
        supabase.from('user_contexts').select('organization_id').eq('user_id', userData.user.id).eq('context_type', 'organization').eq('status', 'active'),
        supabase.from('organization_members').select('organization_id').eq('user_id', userData.user.id).in('role', ['owner', 'directivo']).eq('status', 'active'),
        supabase.from('disciplines').select('id, name, code').eq('is_active', true).order('name'),
        supabase.from('sport_modalities').select('id, name, code, discipline_id').eq('is_active', true).order('name'),
      ])
      const organizationIds = Array.from(
        new Set([
          ...(contexts ?? []).map((context) => context.organization_id).filter((id): id is string => Boolean(id)),
          ...(memberships ?? []).map((membership) => membership.organization_id),
        ])
      )
      if (!organizationIds.length) return setMessage('No hay una organización activa para consultar sus equipos.')
      const scopes = await Promise.all(organizationIds.map((id) => loadOrganizationScope(id)))
      const visibleOrganizationIds = Array.from(new Set(scopes.flatMap((scope) => scope.ids)))
      const [{ data: orgs }, { data: storedContext }] = await Promise.all([
        supabase.from('organizations').select('id, name').in('id', visibleOrganizationIds).order('name'),
        supabase
          .from('user_contexts')
          .select('organization_id')
          .eq('id', window.localStorage.getItem('athlonx-active-context-id') || '')
          .maybeSingle(),
      ])
      const selectedOrganizationId =
        storedContext?.organization_id && visibleOrganizationIds.includes(storedContext.organization_id) ? storedContext.organization_id : orgs?.[0]?.id || ''
      setOrganizations(orgs ?? [])
      setOrganizationId(selectedOrganizationId)
      setDisciplines((sports ?? []) as Discipline[])
      setModalities((modalityRows ?? []) as Modality[])
    }
    void loadBaseData()
  }, [])

  useEffect(() => {
    async function loadTeams() {
      if (!supabase || !organizationId) {
        setTeams([])
        setSelectedTeamId('')
        return
      }
      const scope = await loadOrganizationScope(organizationId)
      if (scope.error) return setMessage(scope.error.message)
      const { data, error } = await supabase
        .from('teams')
        .select('id, name, country, city, logo_url, organization_id, discipline_id, modality_id, athlonx_code, handle')
        .in('organization_id', scope.ids)
        .eq('is_official', true)
        .order('name')
      if (error) return setMessage(error.message)
      setTeams((data ?? []) as Team[])
      setSelectedTeamId((current) => (data?.some((team) => team.id === current) ? current : (data?.[0]?.id ?? '')))
    }
    void loadTeams()
  }, [organizationId])

  useEffect(() => {
    async function loadPlayers() {
      if (!supabase || !selectedTeamId) {
        setPlayers([])
        return
      }
      const { data, error } = await supabase.from('team_players').select('players(id, full_name, shirt_number, position, division)').eq('team_id', selectedTeamId)
      if (error) return setMessage(error.message)
      setPlayers(
        (data ?? [])
          .map((row: { players: Player | Player[] | null }) => (Array.isArray(row.players) ? row.players[0] : row.players))
          .filter(Boolean) as Player[]
      )
    }
    void loadPlayers()
  }, [selectedTeamId])

  const visibleModalities = useMemo(() => modalities.filter((modality) => !disciplineId || modality.discipline_id === disciplineId), [disciplineId, modalities])
  const filteredTeams = useMemo(() => {
    const term = query.trim().toLowerCase()
    return teams.filter((team) => {
      const searchValues = [team.name, team.athlonx_code, team.handle, team.city].filter(Boolean).join(' ').toLowerCase()
      return (!term || searchValues.includes(term)) && (!disciplineId || team.discipline_id === disciplineId) && (!modalityId || team.modality_id === modalityId)
    })
  }, [disciplineId, modalityId, query, teams])
  const selectedTeam = teams.find((team) => team.id === selectedTeamId)

  return (
    <main className="min-h-screen bg-transparent px-5 py-8 text-white lg:ml-64 lg:px-10">
      <div className="mx-auto max-w-7xl space-y-6">
        <header>
          <p className="font-heading text-sm uppercase tracking-[.28em] text-[#b4ff45]">Afiliaciones deportivas</p>
          <h1 className="mt-2 font-heading text-5xl font-black uppercase">Equipos</h1>
          <p className="mt-2 max-w-3xl text-slate-400">Consulta los equipos afiliados a tu organización y revisa sus plantillas.</p>
        </header>
        <TeamsFilterBar
          organizations={organizations}
          organizationId={organizationId}
          setOrganizationId={setOrganizationId}
          query={query}
          setQuery={setQuery}
          disciplines={disciplines}
          disciplineId={disciplineId}
          setDisciplineId={setDisciplineId}
          visibleModalities={visibleModalities}
          modalityId={modalityId}
          setModalityId={setModalityId}
          resultCount={filteredTeams.length}
        />
        <div className="grid gap-6 lg:grid-cols-[1.25fr_.75fr]">
          <TeamsDirectory
            teams={teams}
            filteredTeams={filteredTeams}
            disciplines={disciplines}
            modalities={modalities}
            selectedTeamId={selectedTeamId}
            setSelectedTeamId={setSelectedTeamId}
          />
          <TeamsRosterPanel selectedTeam={selectedTeam} players={players} />
        </div>
      </div>
    </main>
  )
}
