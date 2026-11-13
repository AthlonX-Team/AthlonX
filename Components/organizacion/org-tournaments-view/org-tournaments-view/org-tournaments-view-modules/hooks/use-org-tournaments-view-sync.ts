import { useEffect } from 'react'
import { supabase } from '../../../../../../lib/supabase'
import { OrgTournament } from '../../../tournament-row'
import type { OrgtournamentsviewVm } from './use-org-tournaments-view-state'

// Efectos de org-tournaments-view: sincronizan con el estado y con los datos.
export function useOrgtournamentsviewSync(vm: OrgtournamentsviewVm) {
  const { organization, setTournaments, setLogoUrl, setMessage, loadSponsors } = vm
  useEffect(() => {
    if (!supabase || !organization) return
    supabase.rpc('platform_org_tournaments', { p_org: organization.id }).then(({ data, error }) => {
      if (error) setMessage({ tone: 'danger', text: error.message })
      else setTournaments((data ?? []) as OrgTournament[])
    })
    supabase
      .from('organizations')
      .select('logo_url')
      .eq('id', organization.id)
      .maybeSingle()
      .then(({ data }) => setLogoUrl((data?.logo_url as string | null) ?? null))
    void loadSponsors()
    // Se recarga al cambiar de organización.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [organization?.id])
}
