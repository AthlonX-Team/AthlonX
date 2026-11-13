import type { TournamentcallupspanelVm } from '../../_hooks/tournament-callups-panel-vm'

export function TournamentcallupspanelBlock3({ vm }: { vm: TournamentcallupspanelVm }) {
  const { pendingSelection, hasUnsavedChanges, handlePendingAction } = vm
  return (
    <>
      {pendingSelection && hasUnsavedChanges && (
        <UnsavedChangesDialog onCancel={() => void handlePendingAction('cancel')} onDownload={() => void handlePendingAction('download')} onSave={() => void handlePendingAction('save')} />
      )}
    </>
  )
}

export function UnsavedChangesDialog({ onCancel, onDownload, onSave }: { onCancel: () => void; onDownload: () => void; onSave: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#020910]/80 p-4">
      <div role="dialog" aria-modal="true" className="w-full max-w-lg rounded-[8px] border border-[#31556b] bg-[#0b1d2c] p-6 shadow-2xl">
        <h3 className="text-xl font-bold text-white">Cambios sin guardar</h3>
        <p className="mt-3 text-sm leading-6 text-slate-300">Has realizado cambios en la lista de convocados. ¿Qué deseas hacer antes de cambiar de fecha o división?</p>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button type="button" onClick={onCancel} className="rounded-[5px] border border-[#31556b] px-4 py-3 text-sm font-bold text-slate-200">
            Cancelar
          </button>
          <button type="button" onClick={onDownload} className="rounded-[5px] border border-[#b4ff45]/50 px-4 py-3 text-sm font-bold text-[#dfffba]">
            Descargar
          </button>
          <button type="button" onClick={onSave} className="rounded-[5px] bg-[#b4ff45] px-4 py-3 text-sm font-bold text-[#07131e]">
            Guardar
          </button>
        </div>
      </div>
    </div>
  )
}
