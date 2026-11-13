'use client'

import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { SectionTitle } from '../../../_components/section-title'
import { Relationship } from './types'
import { relationshipNames } from './utils'

export function HierarchySection({ title, items, subtitle }: { title: string; items: Relationship[]; subtitle: string }) {
  return (
    <section className="space-y-6">
      <SectionTitle title={title} action={`${items.length} ${items.length === 1 ? 'organización' : 'organizaciones'}`} />
      <div className="divide-y divide-[var(--ax-line)] rounded-[28px] border border-[var(--ax-line)] bg-[var(--ax-surface)] px-8">
        {items.map((relation) => (
          <Link
            key={relation.id}
            href={`/organizaciones/${relation.organization_id}`}
            className="flex flex-col gap-3 py-6 transition hover:text-[var(--ax-accent-text)] sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-4">
              <span className="rounded-full bg-[var(--ax-accent)] px-4 py-1.5 text-xs font-bold uppercase tracking-[.1em] text-[var(--ax-on-accent)]">
                {relationshipNames[relation.relationship_type] || relation.relationship_type}
              </span>
              <div>
                <p className="text-xl font-semibold">{relation.organization_name}</p>
                <p className="text-sm text-[var(--ax-muted)]">
                  {subtitle}
                  {relation.discipline_name ? ` · ${relation.discipline_name}` : ''}
                </p>
              </div>
            </div>
            <ArrowUpRight size={20} className="text-[var(--ax-muted)]" />
          </Link>
        ))}
      </div>
    </section>
  )
}
