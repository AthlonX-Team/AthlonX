'use client'

export function SectionTitle({ title, action }: { title: string; action?: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <h2 className="font-heading text-5xl font-semibold uppercase leading-none">{title}</h2>
      {action && <span className="text-sm font-semibold text-[var(--ax-accent-text)]">{action}</span>}
    </div>
  )
}
