'use client'

import { FileDown, Wand2 } from 'lucide-react'
import type { LegacyFixturesVm } from '../_hooks/use-legacy-fixtures-section'

// Encabezado de la sección anterior: botones de PDF y generar, y el selector de modo.
export function LegacyFixturesToolbar({ vm }: { vm: LegacyFixturesVm }) {
  const { fixtureMatches, printFixture, canManage, canGenerate, generateFixture, mode, setMode } = vm
  return (
    <>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.2em] text-[#b4ff45]">Planificación</p>
          <h2 className="mt-2 font-display text-3xl uppercase">Generador de fixtures</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">Elige si quieres crear los emparejamientos automáticamente o definir cada partido manualmente.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {fixtureMatches.length > 0 && (
            <button
              type="button"
              onClick={() => printFixture('all')}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-[5px] border border-[#31556b] px-4 py-3 text-sm font-bold text-slate-200 hover:border-[#b4ff45]"
            >
              <FileDown size={17} />
              Generar PDF
            </button>
          )}
          {canManage && (
            <button
              type="button"
              onClick={generateFixture}
              disabled={!canGenerate}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-[5px] bg-[#b4ff45] px-4 py-3 text-sm font-bold text-[#07131e]
                disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Wand2 size={17} />
              Generar fecha
            </button>
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => setMode('automatic')}
          className={`rounded-[5px] border px-4 py-3 text-left ${mode === 'automatic' ? 'border-[#b4ff45] bg-[#b4ff45]/10 text-[#dfffba]' : 'border-[#31556b] text-slate-400'}`}
        >
          <span className="block font-bold">Generación automática</span>
          <span className="mt-1 block text-xs">Empareja equipos consecutivos dentro de cada división.</span>
        </button>
        <button
          type="button"
          onClick={() => setMode('manual')}
          className={`rounded-[5px] border px-4 py-3 text-left ${mode === 'manual' ? 'border-[#b4ff45] bg-[#b4ff45]/10 text-[#dfffba]' : 'border-[#31556b] text-slate-400'}`}
        >
          <span className="block font-bold">Generación manual</span>
          <span className="mt-1 block text-xs">Define local, visitante y división partido por partido.</span>
        </button>
      </div>
    </>
  )
}
