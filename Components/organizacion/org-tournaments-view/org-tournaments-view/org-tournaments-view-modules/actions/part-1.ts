'use client'

import { supabase } from '../../../../../../lib/supabase'
import { OrgTournament, Sponsor } from '../../../tournament-row'
import { formatLabels, statusLabels } from '../../../utils'
import type { useOrgtournamentsviewState } from '../hooks/use-org-tournaments-view-state'

export function createOrgtournamentsviewPart1(ctx: ReturnType<typeof useOrgtournamentsviewState>) {
  const { organization, usage, tournaments, setSponsors, sponsorForm, setSponsorForm, setMessage } = ctx

  async function loadSponsors() {
    if (!supabase || !organization) return
    const { data } = await supabase.from('organization_sponsors').select('id, name, logo_url, website_url').eq('organization_id', organization.id).order('created_at')
    setSponsors((data ?? []) as Sponsor[])
  }
  const quick = tournaments.filter((t) => t.is_quick)
  const official = tournaments.filter((t) => !t.is_quick)
  const active = (t: OrgTournament) => t.status !== 'finished'
  const limits = usage?.limits ?? {}
  const used = usage?.usage ?? {}
  async function saveSponsor() {
    if (!supabase || !organization || !sponsorForm) return
    if (!sponsorForm.name.trim()) return setMessage({ tone: 'danger', text: 'El patrocinador necesita un nombre.' })
    const { error } = await supabase.from('organization_sponsors').insert({
      organization_id: organization.id,
      name: sponsorForm.name.trim(),
      logo_url: sponsorForm.logo.trim() || null,
      website_url: sponsorForm.web.trim() || null,
    })
    if (error) return setMessage({ tone: 'danger', text: error.message })
    setSponsorForm(null)
    setMessage({ tone: 'success', text: 'Patrocinador agregado.' })
    await loadSponsors()
  }
  async function removeSponsor(id: string) {
    if (!supabase) return
    const { error } = await supabase.from('organization_sponsors').delete().eq('id', id)
    if (error) return setMessage({ tone: 'danger', text: error.message })
    await loadSponsors()
  }
  const reportHeader = ['Torneo', 'Tipo', 'Disciplina', 'Equipos', 'Formato', 'Estado']
  const reportRows = () =>
    tournaments.map((t) => [
      t.tournament_name,
      t.is_quick ? 'Rápido' : 'Oficial',
      t.discipline ?? '',
      t.teams,
      t.competition_format ? (formatLabels[t.competition_format] ?? t.competition_format) : '',
      statusLabels[t.status] ?? t.status,
    ])

  return {
    loadSponsors,
    quick,
    official,
    active,
    limits,
    used,
    saveSponsor,
    removeSponsor,
    reportHeader,
    reportRows,
  }
}
