'use client'

export function EmptyState({ children }: { children: React.ReactNode }) {
  return <div className="rounded-[24px] border border-dashed border-[var(--ax-line)] p-8 text-sm text-[var(--ax-muted)]">{children}</div>
}
