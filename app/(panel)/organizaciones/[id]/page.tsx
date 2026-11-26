'use client'

import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, ArrowUpRight, Globe2, Mail, Phone } from 'lucide-react'
import { useEffect, useState } from 'react'
import { supabase } from '../../../../lib/supabase'
import { ContactRow } from './_components/contact-row'
import { Datum } from '../../_components/datum'
import { EmptyState } from '../../_components/empty-state'
import { HierarchySection } from './_components/hierarchy-section'
import { SectionTitle } from '../../_components/section-title'
import { Shell } from '../../_components/shell'
import { SocialRow } from './_components/social-row'
import { Stat } from '../../_components/stat'
import { TournamentCard } from './_components/tournament-card'
import { OrganizationPayload, Team, TournamentFilter } from './_components/types'
import { externalUrl, filterLabels, organizationTypes, pickRandom, shuffle, socialNetworks } from './_components/utils'
import { createPagePart1 } from './actions/page/part-1'
import { usePageState } from './_hooks/use-page-state'
import { usePageSync } from './_hooks/use-page-sync'
import { PageBlock1 } from './sections/page/block-1'

export default function PublicOrganizationPage() {
  // Primero los hooks y la carga; los valores derivados (createPagePart1) se calculan solo cuando ya llegaron
  // los datos, porque leen campos que al inicio son null (antes la página se caía al abrirla).
  const estado = usePageState()
  usePageSync(estado)
  const { data, loading, error } = estado
  if (loading)
    return (
      <Shell>
        <p className="text-[var(--ax-muted)]">Cargando organización...</p>
      </Shell>
    )
  if (error || !data?.organization)
    return (
      <Shell>
        <div className="rounded-[10px] border border-red-400/30 bg-red-500/10 p-5 text-red-200">{error || 'Esta organización no está disponible.'}</div>
      </Shell>
    )
  const todo = { ...estado, ...createPagePart1({ ...estado }) }
  return (
    <main className="min-h-screen bg-[var(--ax-bg)] pb-16 text-[var(--ax-text)] lg:ml-64">
      <PageBlock1 vm={todo} />
    </main>
  )
}
