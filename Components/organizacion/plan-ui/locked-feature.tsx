'use client'

import { Lock } from 'lucide-react'
import { ButtonLink } from '../../mi-equipo/ui'
import { Chip } from './chip'
import { upgradeHref } from './utils'

// Solo anuncia Pro: Élite aún no se vende y no debe mencionarse al cliente.
export function LockedFeature({ label, plan = 'Pro' }: { label: string; plan?: 'Pro' }) {
  return (
    <div className="flex flex-col gap-3 rounded-[14px] border border-[var(--ax-line)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-2.5">
        <Lock size={15} aria-hidden="true" className="shrink-0 text-[var(--ax-muted)]" />
        <span className="text-[13px] text-[var(--ax-muted)]">{label}</span>
        <Chip tone="accent">Disponible en {plan}</Chip>
      </div>
      <ButtonLink href={upgradeHref} variant="secondary">
        Mejorar plan
      </ButtonLink>
    </div>
  )
}
