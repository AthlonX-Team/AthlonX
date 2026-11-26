'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ChevronRight, Inbox } from 'lucide-react'
import { CSSProperties, ReactNode } from 'react'
import { Badge, Card, CardHeader, EmptyState, cx } from '../../../Components/mi-equipo/ui'
import { initialsOf } from '../../../Components/mi-equipo/ui/utils'

// Piezas compartidas de los perfiles públicos (persona, equipo y organización). Usan el mismo lenguaje
// que el resto del panel (.ax-v2): tarjetas de 20 px, tokens var(--ax-*), Bebas en títulos e Inter en la interfaz.

// Página del perfil: mismo ancho y márgenes que Mi equipo o Finanzas, con el enlace para volver.
export function ProfilePage({ children }: { children: ReactNode }) {
  const router = useRouter()
  return (
    <main className="ax-v2 min-h-screen bg-transparent text-[var(--ax-text)] lg:ml-64">
      <div className="mx-auto max-w-[1184px] space-y-5 px-4 pb-16 pt-5 sm:space-y-6 sm:px-8 sm:pt-8 lg:px-10">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex cursor-pointer items-center gap-2 rounded-[10px] text-sm font-semibold text-[var(--ax-muted)] transition-colors hover:text-[var(--ax-accent-text)]"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Volver
        </button>
        {children}
      </div>
    </main>
  )
}

// Foto o escudo grande del encabezado. Persona: redondo; equipo y organización: cuadrado de 20 px.
function ProfileMark({ name, src, round }: { name: string; src?: string | null; round?: boolean }) {
  return (
    <span
      className={cx(
        'flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden font-display text-[34px] leading-none sm:h-28 sm:w-28 sm:text-[46px]',
        round ? 'rounded-full' : 'rounded-[20px]',
        src ? 'border border-[var(--ax-line)] bg-[var(--ax-surface-raised)]' : 'bg-[var(--ax-accent)] text-[var(--ax-on-accent)]'
      )}
    >
      {src ? <img src={src} alt="" className="h-full w-full object-cover" /> : initialsOf(name)}
    </span>
  )
}

// Encabezado: foto o escudo, rótulo (rol o tipo · disciplina), nombre, datos cortos y acciones.
export function ProfileHero({
  name,
  image,
  round,
  eyebrow,
  chips,
  description,
  actions,
}: {
  name: string
  image?: string | null
  round?: boolean
  eyebrow?: string
  chips: Array<string | null | undefined>
  description?: string | null
  actions?: ReactNode
}) {
  // Sin repetir: muchos perfiles guardan "Panamá" como ciudad y como país.
  const unique = [...new Set(chips.filter((chip): chip is string => Boolean(chip)))]
  return (
    <Card className="relative overflow-hidden">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[var(--ax-accent)] via-[var(--ax-accent)]/40 to-transparent" />
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-7">
        <ProfileMark name={name} src={image} round={round} />
        <div className="min-w-0 flex-1 space-y-3">
          {eyebrow && <p className="text-[11px] font-bold uppercase tracking-[.2em] text-[var(--ax-accent-text)]">{eyebrow}</p>}
          <h1 className="break-words font-display text-[40px] uppercase leading-[.95] tracking-[.01em] text-[var(--ax-text)] [text-wrap:balance] sm:text-[56px]">{name}</h1>
          {unique.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {unique.map((chip) => (
                <Badge key={chip}>{chip}</Badge>
              ))}
            </div>
          )}
          {description && <p className="max-w-2xl text-[15px] leading-6 text-[var(--ax-text-secondary)]">{description}</p>}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap gap-2 sm:self-start">{actions}</div>}
      </div>
    </Card>
  )
}

// Cifras del perfil, con el mismo estilo que los indicadores de Finanzas.
export function ProfileStats({ stats }: { stats: Array<{ value: number; label: string }> }) {
  if (!stats.length) return null
  return (
    // Las columnas siguen la cantidad de cifras (hasta 4), para que no queden huecos al final de la fila.
    <div
      className="grid grid-cols-[repeat(var(--cols),minmax(0,1fr))] gap-3 sm:grid-cols-[repeat(var(--cols-sm),minmax(0,1fr))] sm:gap-4"
      style={{ '--cols': Math.min(stats.length, 2), '--cols-sm': Math.min(stats.length, 4) } as CSSProperties}
    >
      {stats.map((stat) => (
        <div key={stat.label} className="rounded-[20px] border border-[var(--ax-line)] bg-[var(--ax-surface)] p-4 sm:p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[.1em] text-[var(--ax-muted)]">{stat.label}</p>
          <p className="mt-1.5 font-display text-[36px] leading-none tabular-nums text-[var(--ax-text)]">{stat.value}</p>
        </div>
      ))}
    </div>
  )
}

// Sección del perfil: tarjeta con título en Bebas y, opcionalmente, un contador o acciones.
export function ProfileSection({
  id,
  title,
  subtitle,
  count,
  actions,
  className,
  children,
}: {
  id: string
  title: string
  subtitle?: string
  count?: number
  actions?: ReactNode
  className?: string
  children: ReactNode
}) {
  return (
    <div id={id} className="scroll-mt-6">
      <Card labelledBy={`perfil-${id}`} className={cx('space-y-4', className)}>
        <CardHeader id={`perfil-${id}`} title={title} subtitle={subtitle} actions={actions ?? (count !== undefined ? <Badge>{count}</Badge> : undefined)} />
        {children}
      </Card>
    </div>
  )
}

// Datos sueltos (tipo, sede, código…) en una cuadrícula de dos columnas.
export function ProfileFacts({ items }: { items: Array<{ label: string; value: string }> }) {
  if (!items.length) return null
  return (
    <dl className="grid gap-3 sm:grid-cols-2">
      {items.map((item) => (
        <div key={item.label} className="min-w-0 rounded-[14px] bg-[var(--ax-surface-raised)] px-4 py-3">
          <dt className="text-[11px] font-semibold uppercase tracking-[.1em] text-[var(--ax-muted)]">{item.label}</dt>
          <dd className="mt-1 break-words text-[15px] font-semibold text-[var(--ax-text)]">{item.value}</dd>
        </div>
      ))}
    </dl>
  )
}

// Lista de filas enlazadas (equipos, personas, organizaciones, torneos), como las listas del panel.
export function ProfileList({ children }: { children: ReactNode }) {
  return <ul className="divide-y divide-[var(--ax-line)] overflow-hidden rounded-[14px] border border-[var(--ax-line)]">{children}</ul>
}

// Sin href (por ejemplo, un jugador sin cuenta) la fila se muestra igual, pero sin enlace.
export function ProfileRow({ href, mark, title, subtitle, trailing }: { href?: string | null; mark: ReactNode; title: string; subtitle?: string | null; trailing?: ReactNode }) {
  const content = (
    <>
      {mark}
      <span className="min-w-0 flex-1">
        <span className={cx('block truncate text-[15px] font-semibold text-[var(--ax-text)]', href && 'decoration-[var(--ax-accent-text)] underline-offset-4 group-hover:underline')}>{title}</span>
        {subtitle && <span className="block truncate text-[13px] text-[var(--ax-muted)]">{subtitle}</span>}
      </span>
      {trailing && <span className="flex shrink-0 items-center gap-2">{trailing}</span>}
      {href && <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-[var(--ax-muted)] transition-transform duration-150 group-hover:translate-x-0.5" />}
    </>
  )
  const rowClass = 'group flex min-h-[64px] items-center gap-3 px-4 py-3'
  return (
    <li>
      {href ? (
        <Link href={href} className={cx(rowClass, 'transition-colors duration-150 hover:bg-[var(--ax-hover)]')}>
          {content}
        </Link>
      ) : (
        <div className={rowClass}>{content}</div>
      )}
    </li>
  )
}

// Contacto: icono y etiqueta a la izquierda, enlace a la derecha.
export function ProfileContact({ rows, empty, note }: { rows: Array<{ key: string; icon: ReactNode; label: string; value?: string; href?: string }>; empty: string; note?: string }) {
  return (
    <div className="space-y-3">
      {rows.length ? (
        <ul className="divide-y divide-[var(--ax-line)]">
          {rows.map((row) => (
            <li key={row.key} className="flex items-center justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
              <span className="flex shrink-0 items-center gap-2 text-[13px] text-[var(--ax-muted)]">
                <span aria-hidden="true" className="text-[var(--ax-text-secondary)] [&_svg]:h-4 [&_svg]:w-4">
                  {row.icon}
                </span>
                {row.label}
              </span>
              {row.href ? (
                <a
                  href={row.href}
                  target={row.href.startsWith('http') ? '_blank' : undefined}
                  rel="noreferrer"
                  aria-label={row.value ? undefined : row.label}
                  className="min-w-0 truncate text-[13px] font-semibold text-[var(--ax-accent-text)] hover:underline"
                >
                  {row.value || 'Abrir'}
                </a>
              ) : (
                <span className="min-w-0 truncate text-[13px] font-semibold">{row.value}</span>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-[var(--ax-muted)]">{empty}</p>
      )}
      {note && <p className="text-xs leading-5 text-[var(--ax-muted)]">{note}</p>}
    </div>
  )
}

export function ProfileEmpty({ title, description }: { title: string; description: string }) {
  return <EmptyState icon={Inbox} title={title} description={description} />
}

// Fila de torneo: imagen, nombre, datos y estado. La comparten los tres perfiles.
export function TournamentRow({
  id,
  name,
  cover,
  meta,
  dates,
  status,
  note,
}: {
  id: string
  name: string
  cover?: string | null
  meta?: string
  dates?: string
  status?: string | null
  note?: string
}) {
  return (
    <ProfileRow
      href={`/torneos/ver/${id}`}
      mark={
        <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] text-sm font-bold">
          {cover ? <img src={cover} alt="" className="h-full w-full object-cover" /> : initialsOf(name)}
        </span>
      }
      title={name}
      subtitle={[dates, meta, note].filter(Boolean).join(' · ')}
      trailing={status ? <Badge tone={status === 'En curso' ? 'success' : 'neutral'}>{status}</Badge> : undefined}
    />
  )
}
