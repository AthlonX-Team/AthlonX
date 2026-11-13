'use client'

import { cx } from '../../mi-equipo/ui'
import { TabItem } from './types'

export function TournamentTabs<T extends string>({ tabs, active, onChange }: { tabs: TabItem<T>[]; active: T; onChange: (value: T) => void }) {
  return (
    <nav aria-label="Secciones del torneo" className="ax-scroll-x -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <div role="tablist" className="flex min-w-max gap-6 border-b border-[var(--ax-line)]">
        {tabs.map((tab) => {
          const selected = tab.value === active
          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => onChange(tab.value)}
              className={cx(
                'relative -mb-px h-11 cursor-pointer whitespace-nowrap border-b-2 text-sm font-semibold transition-colors duration-150',
                selected ? 'border-[var(--ax-accent)] text-[var(--ax-text)]' : 'border-transparent text-[var(--ax-muted)] hover:text-[var(--ax-text)]'
              )}
            >
              {tab.label}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
