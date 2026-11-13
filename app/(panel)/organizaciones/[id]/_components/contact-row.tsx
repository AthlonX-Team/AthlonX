'use client'

export function ContactRow({ icon, label, value, href }: { icon: React.ReactNode; label: string; value: string; href?: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-[var(--ax-line)]/60 py-3 last:border-0">
      <span className="flex items-center gap-2 text-sm text-[var(--ax-muted)]">
        {icon}
        {label}
      </span>
      <a href={href} target={href?.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="truncate text-sm font-semibold text-[var(--ax-accent-text)] hover:underline">
        {value}
      </a>
    </div>
  )
}
