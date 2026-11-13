'use client'

import { SocialIcon } from './types'

export function SocialRow({ label, Icon, href }: { label: string; Icon: SocialIcon; href: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-[var(--ax-line)]/60 py-3 last:border-0">
      <span className="text-sm text-[var(--ax-muted)]">{label}</span>
      <a href={href} target="_blank" rel="noreferrer" aria-label={label} className="text-[var(--ax-accent-text)] transition hover:text-[var(--ax-text)]">
        <Icon size={20} />
      </a>
    </div>
  )
}
