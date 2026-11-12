'use client'

export function CalendarLegend() {
  const indicators = [
    { label: 'Equipo', dotClass: 'bg-[#b4ff45]' },
    { label: 'Organización', dotClass: 'bg-blue-400' },
    { label: 'Partido o torneo', dotClass: 'bg-amber-300' },
    { label: 'Reunión', dotClass: 'bg-red-400' },
    { label: 'Otra actividad', dotClass: 'bg-violet-300' },
  ]

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-white/5 py-4 text-[11px] text-slate-400" aria-label="Indicadores del calendario">
      {indicators.map((indicator) => (
        <span key={indicator.label} className="inline-flex items-center gap-1.5">
          <span className={`h-1.5 w-1.5 rounded-full ${indicator.dotClass}`} />
          {indicator.label}
        </span>
      ))}
    </div>
  )
}
