import { Heart, Brain, ArrowRightLeft, Square } from 'lucide-react'
import type { MatchesVm } from '../../_hooks/matches-vm'

export function MatchesChangesPanel({ vm }: { vm: MatchesVm }) {
  // sin datos
  return (
    <>
      <div className="mt-5 rounded-xl border border-white/10 bg-[#142332] p-4">
        <p className="font-heading text-xs uppercase tracking-[.25em] text-slate-400">Indicadores de jugadores</p>
        <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-5">
          <span className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2">
            <Square size={14} fill="#facc15" className="text-yellow-400" /> Tarjeta amarilla
          </span>
          <span className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2">
            <Square size={14} fill="#ef4444" className="text-red-500" /> Tarjeta roja
          </span>
          <span className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2">
            <Heart size={15} className="text-red-500" /> Jugador lesionado
          </span>
          <span className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2">
            <Brain size={15} className="text-orange-400" /> Conmoción cerebral
          </span>
          <span className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2">
            <ArrowRightLeft size={15} className="text-white" /> Cambio realizado
          </span>
        </div>
      </div>
    </>
  )
}
