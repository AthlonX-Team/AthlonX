'use client'

import type { ReactNode } from 'react'
import { Pencil } from 'lucide-react'
import { Badge, Button, cx } from '../../mi-equipo/ui'
import { CopyCodeButton } from './copy-code-button'

export function Hero({
  initials,
  image,
  round = true,
  kindLabel,
  title,
  code,
  chips,
  canEdit = true,
  editing,
  onEdit,
}: {
  initials: string
  image?: string | null
  round?: boolean
  kindLabel: string
  title: string
  code?: string
  chips?: ReactNode
  canEdit?: boolean
  editing: boolean
  onEdit: () => void
}) {
  return (
    <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between md:gap-6">
      <div className="flex min-w-0 items-center gap-3.5 sm:gap-5">
        <span
          aria-hidden="true"
          className={cx(
            'flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden font-display text-[24px] text-[var(--ax-on-accent)] sm:h-[72px] ' +
            'sm:w-[72px] sm:text-[30px] lg:h-20 lg:w-20 lg:text-[34px]',
            !image && 'bg-[var(--ax-accent)]',
            round ? 'rounded-full' : 'rounded-[14px] lg:rounded-[18px]'
          )}
        >
          {image ? <img src={image} alt="" className="h-full w-full object-cover" /> : initials || 'AX'}
        </span>
        <div className="min-w-0 space-y-2">
          <h1 className={'font-display text-[34px] uppercase leading-[36px] tracking-[.02em] text-[var(--ax-text)] [overflow-wrap:anywhere] sm:text-[40px] ' +
            'sm:leading-[42px] lg:text-[48px] lg:leading-[50px]'}>
            {title}
          </h1>
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <Badge>{kindLabel}</Badge>
            {code && (
              <span className="inline-flex items-center gap-1 text-[13px] font-medium text-[var(--ax-text-secondary)]">
                {code}
                <CopyCodeButton value={code} label="Copiar código AthlonX" />
              </span>
            )}
            {chips}
            {editing && <Badge tone="warning">Editando</Badge>}
          </div>
        </div>
      </div>
      {canEdit && !editing && (
        <Button variant="primary" icon={Pencil} onClick={onEdit} className="w-full sm:w-auto">
          Editar información
        </Button>
      )}
    </header>
  )
}
