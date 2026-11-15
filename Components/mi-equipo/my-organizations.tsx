'use client'

import { useEffect, useState } from 'react'
import type { AccountContext } from '../../lib/account-contexts/types'
import { loadAccountContexts } from '../../lib/account-contexts/utils'
import { supabase } from '../../lib/supabase'
import { Badge, ButtonLink, Card, EntityMark } from './ui'

// Organizaciones donde la persona es directivo. Antes estaban en /directivo; los equipos ya salen en la lista de arriba.
export function MyOrganizations() {
  const [organizations, setOrganizations] = useState<AccountContext[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    async function load() {
      if (!supabase) return
      const { data } = await supabase.auth.getUser()
      if (!data.user) return
      try {
        const contexts = await loadAccountContexts(data.user.id)
        if (!active) return
        setOrganizations(contexts.filter((context) => context.contextType === 'organization' && context.role === 'directivo' && context.organizationId))
      } catch {
        if (active) setError('No se pudieron cargar tus organizaciones.')
      }
    }
    void load()
    return () => {
      active = false
    }
  }, [])

  if (error) {
    return (
      <p role="alert" className="text-sm text-[var(--ax-danger-text)]">
        {error}
      </p>
    )
  }
  if (!organizations.length) return null
  return (
    <section aria-labelledby="organizaciones-que-diriges" className="space-y-3">
      <h2 id="organizaciones-que-diriges" className="font-display text-[26px] uppercase leading-none">
        Organizaciones que diriges
      </h2>
      <ul className="grid gap-4 md:grid-cols-2">
        {organizations.map((organization) => (
          <li key={organization.id}>
            <Card className="flex h-full flex-wrap items-center gap-3">
              <EntityMark name={organization.name} src={organization.imageUrl} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-base font-semibold text-[var(--ax-text)]">{organization.name}</p>
                <p className="text-[13px] text-[var(--ax-muted)]">{organization.discipline ? `Organización · ${organization.discipline}` : 'Organización'}</p>
              </div>
              <Badge tone="success">Directivo</Badge>
              <ButtonLink href={`/organizaciones/${organization.organizationId}`} size="sm">
                Abrir organización
              </ButtonLink>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  )
}
