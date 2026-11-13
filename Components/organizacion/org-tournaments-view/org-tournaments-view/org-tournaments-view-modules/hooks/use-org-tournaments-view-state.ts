'use client'

import { useState } from 'react'
import { hasFlag } from '../../../../plan-ui/utils'
import { ActiveOrganization } from '../../../../plan-ui/types'
import { OrgTournament, Sponsor } from '../../../tournament-row'
import type { createOrgtournamentsviewPart1 } from '../actions/part-1'

// Estado y valores derivados de org-tournaments-view.
export function useOrgtournamentsviewState({ org }: { org: ActiveOrganization }) {
  const { organization, plan, usage } = org
  const [tournaments, setTournaments] = useState<OrgTournament[]>([])
  const [sponsors, setSponsors] = useState<Sponsor[]>([])
  const [logoUrl, setLogoUrl] = useState<string | null>(null)
  const [sponsorForm, setSponsorForm] = useState<{ name: string; logo: string; web: string } | null>(null)
  const [message, setMessage] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null)
  const officialOn = hasFlag(plan, 'torneos_oficiales')
  const sponsorsOn = hasFlag(plan, 'patrocinios')
  const reportsOn = hasFlag(plan, 'reportes')
  const logoOn = hasFlag(plan, 'logo_reportes')
  return {
    org,
    organization,
    plan,
    usage,
    tournaments,
    setTournaments,
    sponsors,
    setSponsors,
    logoUrl,
    setLogoUrl,
    sponsorForm,
    setSponsorForm,
    message,
    setMessage,
    officialOn,
    sponsorsOn,
    reportsOn,
    logoOn,
  }
}

export type OrgtournamentsviewVm = ReturnType<typeof useOrgtournamentsviewState> & ReturnType<typeof createOrgtournamentsviewPart1>
