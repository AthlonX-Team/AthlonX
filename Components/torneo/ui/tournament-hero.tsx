'use client'

import { useState, type ReactNode } from 'react'
import { Check, Copy, LucideIcon } from 'lucide-react'
import { initialsOf } from '../../mi-equipo/ui'
import { BannerArt } from './banner-art'
import { TournamentSport } from './types'

export function TournamentHero({
  name,
  sport,
  bannerUrl,
  photoUrl,
  badges,
  meta,
  code,
  actions,
}: {
  name: string
  sport: TournamentSport
  bannerUrl?: string | null
  photoUrl?: string | null
  badges: ReactNode
  meta: { icon: LucideIcon; label: string }[]
  code?: string | null
  actions?: ReactNode
}) {
  const [copied, setCopied] = useState(false)
  async function copyCode() {
    if (!code) return
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }
  return (
    <section aria-labelledby="tournament-title" className="min-w-0">
      <div className="relative h-[120px] overflow-hidden rounded-2xl border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] sm:h-[200px] sm:rounded-[20px]">
        {bannerUrl ? <img src={bannerUrl} alt="" className="h-full w-full object-cover" /> : <BannerArt sport={sport} />}
      </div>
      <div className="flex flex-col gap-4 px-4 sm:flex-row sm:gap-6 sm:px-6">
        <span className={'relative z-10 -mt-10 flex h-[76px] w-[76px] shrink-0 items-center justify-center overflow-hidden rounded-[14px] bg-[var(--ax-accent)] ' +
          'font-display text-[34px] text-[var(--ax-on-accent)] ring-4 ring-[var(--ax-bg)] sm:-mt-16 sm:h-[120px] sm:w-[120px] sm:rounded-[20px] ' +
          'sm:text-[52px]'}>
          {photoUrl ? <img src={photoUrl} alt={`Foto de ${name}`} className="h-full w-full object-cover" /> : initialsOf(name)}
        </span>
        <div className="min-w-0 flex-1 space-y-2.5 sm:pt-3">
          <div className="flex flex-wrap items-center gap-1.5">{badges}</div>
          <h1 id="tournament-title" className="font-display text-[32px] uppercase leading-[34px] tracking-[.02em] text-[var(--ax-text)] [text-wrap:balance] sm:text-[44px] sm:leading-[46px]">
            {name}
          </h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-[var(--ax-text-secondary)]">
            {meta.map(({ icon: Icon, label }) => (
              <span key={label} className="inline-flex min-w-0 items-center gap-1.5">
                <Icon size={15} aria-hidden="true" className="shrink-0 text-[var(--ax-muted)]" />
                <span className="truncate">{label}</span>
              </span>
            ))}
            {code && (
              <button
                type="button"
                onClick={() => void copyCode()}
                title={copied ? 'Copiado' : 'Copiar código'}
                className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1 font-medium text-[var(--ax-muted)] hover:bg-[var(--ax-hover)] hover:text-[var(--ax-text)]"
              >
                {code}
                {copied ? <Check size={13} aria-hidden="true" className="text-[var(--ax-accent-text)]" /> : <Copy size={13} aria-hidden="true" />}
                <span className="sr-only">{copied ? 'Código copiado' : 'Copiar código del torneo'}</span>
              </button>
            )}
          </div>
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2 sm:pt-4">{actions}</div>}
      </div>
    </section>
  )
}
