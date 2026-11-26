import { ArrowUpRight } from 'lucide-react'
import type { PageVm } from '../_hooks/page-vm'

// Cabecera pública de la organización: escudo, nombre, tipo, disciplinas y marca de agua.
export function OrgPageHero({ vm }: { vm: PageVm }) {
  const { watermark, organization, typeLabel, disciplineNames, initials } = vm
  return (
    <section className="relative overflow-hidden rounded-[28px] border border-[var(--ax-line)] bg-[var(--ax-surface)] px-6 pb-10 pt-12 sm:px-12">
      {watermark && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-6 top-8 font-display text-[220px] font-bold uppercase leading-none text-[var(--ax-watermark)] sm:text-[320px]"
        >
          {watermark}
        </span>
      )}
      <div aria-hidden="true" className="absolute -left-16 bottom-16 h-2 w-[120%] -rotate-[9deg] bg-[var(--ax-accent)]" />
      <div className="relative flex flex-col gap-8 md:flex-row md:items-center">
        <div
          className={`flex h-36 w-36 shrink-0 items-center justify-center overflow-hidden rounded-[32px] text-[var(--ax-on-accent)] ${organization.logo_url ? '' : 'bg-[var(--ax-accent)]'}`}
        >
          {organization.logo_url ? (
            <img src={organization.logo_url} alt={organization.name} className="h-full w-full object-cover" />
          ) : (
            <span className="font-display text-6xl font-bold">{initials}</span>
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-4">
          <p className="font-heading text-sm font-semibold uppercase tracking-[.22em] text-[var(--ax-accent-text)]">
            {[typeLabel, disciplineNames].filter(Boolean).join(' · ')}
          </p>
          <h1 className="font-display text-4xl font-bold uppercase leading-[0.95] sm:text-6xl lg:text-[80px]">{organization.name}</h1>
          {organization.description && <p className="max-w-3xl text-lg leading-8 text-[var(--ax-muted)]">{organization.description}</p>}
          <div className="relative z-10 flex flex-wrap gap-2.5">
            {/* Sin repetir: muchos equipos guardan "Panamá" como ciudad y como país. */}
            {[...new Set([organization.city, organization.country, organization.athlonx_code].filter(Boolean))]
              .map((item) => (
                <span key={item} className="rounded-full border border-[var(--ax-line)] bg-[var(--ax-surface)] px-4 py-2 text-sm font-medium">
                  {item}
                </span>
              ))}
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href="#torneos"
              className={[
                'inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--ax-line)] px-7 py-4 text-base font-semibold',
                'transition hover:border-[var(--ax-accent-text)] hover:text-[var(--ax-accent-text)]',
              ].join(' ')}
            >
              Ver torneos
              <ArrowUpRight size={18} />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
