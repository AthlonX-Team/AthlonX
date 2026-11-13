'use client'

import { SearchField, Segment } from '../ui'

// Pestañas por división de la plantilla y el buscador de jugadores.
export function TeamRosterTabs({
  tabs,
  activeId,
  countFor,
  onSelect,
  query,
  setQuery,
}: {
  tabs: { id: string; name: string }[]
  activeId: string | null
  countFor: (id: string) => number
  onSelect: (id: string) => void
  query: string
  setQuery: (value: string) => void
}) {
  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div role="group" aria-label="Divisiones" className="ax-scroll-x -mx-4 flex min-w-0 gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {tabs.map((tab) => (
          <Segment key={tab.id} active={tab.id === activeId} label={tab.name} count={countFor(tab.id)} onClick={() => onSelect(tab.id)} />
        ))}
      </div>
      <SearchField value={query} onChange={setQuery} label="Buscar en la plantilla" placeholder="Nombre o dorsal" className="lg:w-[220px] lg:shrink-0" />
    </div>
  )
}
