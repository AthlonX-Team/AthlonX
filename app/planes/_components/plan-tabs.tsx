'use client'

import type { ReactNode } from 'react'
import { AccountKind } from './types'
import { tabs } from './utils'

// Selector por tipo de cuenta (Para ti, Para tu equipo, Para tu organización). Lo usan /planes y la portada.
// La nota de abajo explica qué pestaña elegir; la portada la reemplaza por la suya.
export function PlanTabs({ tab, onTab, className = '', hint }: { tab: AccountKind; onTab: (next: AccountKind) => void; className?: string; hint?: ReactNode }) {
  return (
    <div className={className}>
      <div role="tablist" aria-label="Tipo de cuenta" className="inline-flex flex-wrap gap-2 rounded-2xl border border-white/10 bg-white/[0.04] p-1.5">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => onTab(item.id)}
            className={`cursor-pointer rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors ${tab === item.id ? 'bg-[#B4FF45] text-[#07131e]' : 'text-slate-200 hover:bg-white/[0.06]'}`}
          >
            {item.label}
          </button>
        ))}
      </div>
      <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-300">
        {hint ?? (
          <>
            ¿No sabes cuál? Si juegas o entrenas, <strong className="text-white">Para ti</strong>. Si administras un equipo, <strong className="text-white">Para tu equipo</strong>. Si organizas
        torneos o ligas, <strong className="text-white">Para tu organización</strong>.
          </>
        )}
      </p>
    </div>
  )
}
