import type { LegacytournamentknockoutbracketVm } from '../../_hooks/legacy-tournament-knockout-bracket-vm';

export function LegacytournamentknockoutbracketBlock1({ vm }: { vm: LegacytournamentknockoutbracketVm }) {
  const { canManage, footballEight, stages, selectedDivision, setSelectedDivision, generationMode, confirmDelete, setConfirmDelete, deleting, divisions, deleteBracket, generateBracket, printBracket } = vm
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[.2em] text-[#b4ff45]">
                  Eliminación directa
                </p>
                <h2 className="mt-2 text-2xl font-black text-white">Llaves por división</h2>
                {footballEight && (
                  <p className="mt-2 text-sm text-slate-300">
                    16 equipos · Octavos → cuartos → semifinales → final. Los partidos
                    se crean y los ganadores avanzan automáticamente.
                  </p>
                )}
              </div>
              {canManage && (
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={printBracket}
                    disabled={!stages.length}
                    className="rounded-lg border border-[#31556b] px-4 py-2 font-bold text-white
                      disabled:cursor-not-allowed disabled:opacity-50">
                    PDF de la llave
                  </button>
                  {footballEight && stages.length > 0 && (
                    <button type="button" onClick={() => setConfirmDelete(true)}
                      className="rounded-lg border border-[#ff7d88]/60 px-4 py-2 font-bold text-[#ffb0b7]
                        hover:bg-[#ff7d88]/10">
                      Eliminar llave
                    </button>
                  )}
                  {(!footballEight || generationMode === 'automatic') && !stages.length && (
                    <button
                      type="button"
                      onClick={() => void generateBracket()}
                      className="rounded-lg bg-[#b4ff45] px-4 py-2 font-bold text-[#07131e]"
                    >
                      Generar llave automática
                    </button>
                  )}
                </div>
              )}
            </div>
      {canManage && footballEight && confirmDelete && (
              <div role="group" aria-label="Confirmar eliminación de la llave"
                className="mt-5 flex flex-wrap items-center gap-3 rounded-lg border border-[#ff7d88]/40 bg-[#ff7d88]/10 p-4">
                <p className="min-w-0 flex-1 text-sm text-slate-200">
                  Se eliminarán todos los cruces y partidos de la llave. Después podrás generar una nueva con cruces sorteados al azar.
                </p>
                <button type="button" onClick={() => setConfirmDelete(false)} disabled={deleting}
                  className="rounded-lg border border-[#31556b] px-4 py-2 font-bold text-white disabled:opacity-50">
                  Cancelar
                </button>
                <button type="button" onClick={() => void deleteBracket()} disabled={deleting}
                  className="rounded-lg bg-[#ff7d88] px-4 py-2 font-bold text-[#07131e] disabled:opacity-50">
                  {deleting ? 'Eliminando…' : 'Sí, eliminar llave'}
                </button>
              </div>
            )}
      <div className="mt-5 flex flex-wrap gap-2">
              {divisions.map(([id, name]) => (
                <button key={id} type="button" onClick={() => setSelectedDivision(id)}
                  className={`rounded-lg px-4 py-2 text-sm font-bold ${selectedDivision === id
                    ? 'bg-[#b4ff45] text-[#07131e]' : 'border border-[#31556b] text-slate-300'}`}>
                  {name}
                </button>
              ))}
            </div>
    </>
  )
}
