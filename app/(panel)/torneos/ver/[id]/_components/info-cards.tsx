'use client'

export function InfoCard({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="mt-6 rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] p-4 sm:p-5">
      <p className="font-display text-xl uppercase leading-none tracking-[.02em] text-[var(--ax-text)]">{title}</p>
      {description && <p className="mt-1.5 text-[13px] text-[var(--ax-muted)]">{description}</p>}
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
    </div>
  )
}

export function InfoTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-3.5">
      <p className="text-[11px] font-bold uppercase tracking-[.1em] text-[var(--ax-muted)]">{label}</p>
      <p className="mt-1.5 text-[15px] font-semibold text-[var(--ax-text)]">{value}</p>
    </div>
  )
}

// Imagen de perfil y banner del torneo: se comprimen en el navegador y se guardan en la fila del torneo.
