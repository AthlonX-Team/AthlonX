import type { MatchesVm } from '../../_hooks/matches-vm'

export function MatchesFinishConfirm({ vm }: { vm: MatchesVm }) {
  const { busy, confirmation, finishConfirmation, finishMatch, setConfirmation, setFinishConfirmation } = vm
  return (
    <>
      {confirmation === 'finish' && (
        <div className="mt-4 rounded-xl border border-red-300 bg-red-950/30 p-4">
          <p className="font-bold text-red-200">¿Confirmas finalizar el partido?</p>
          <p className="mt-1 text-sm text-red-200/80">Escribe exactamente Confirmar para habilitar la finalización.</p>
          <input
            value={finishConfirmation}
            onChange={(event) => setFinishConfirmation(event.target.value)}
            placeholder="Confirmar"
            className="mt-3 w-full rounded-lg border border-red-300/50 bg-[#142332] px-3 py-2 text-sm text-white placeholder:text-slate-500"
          />
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              disabled={busy || finishConfirmation !== 'Confirmar'}
              onClick={finishMatch}
              className="rounded-lg bg-red-500 px-3 py-2 text-sm font-bold text-white disabled:opacity-40"
            >
              Confirmar finalización
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirmation(null)
                setFinishConfirmation('')
              }}
              className="rounded-lg border border-red-300 px-3 py-2 text-sm font-bold text-red-200"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
    </>
  )
}
