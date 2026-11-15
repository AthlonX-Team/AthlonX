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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--ax-bg)]/80 p-4">
      <div role="dialog" aria-modal="true" className="w-full max-w-lg rounded-[8px] border border-[var(--ax-line-strong)] bg-[var(--ax-surface)] p-6 shadow-2xl">
        <h3 className="text-xl font-bold text-[var(--ax-text)]">Cambios sin guardar</h3>
        <p className="mt-3 text-sm leading-6 text-[var(--ax-text-secondary)]">Has realizado cambios en la lista de convocados. ¿Qué deseas hacer antes de cambiar de fecha o división?</p>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button type="button" onClick={onCancel} className="rounded-[5px] border border-[var(--ax-line-strong)] px-4 py-3 text-sm font-bold text-[var(--ax-text)]">
            Cancelar
          </button>
          <button type="button" onClick={onDownload} className="rounded-[5px] border border-[var(--ax-accent-line)] px-4 py-3 text-sm font-bold text-[var(--ax-accent-text)]">
            Descargar
          </button>
          <button type="button" onClick={onSave} className="rounded-[5px] bg-[var(--ax-accent)] px-4 py-3 text-sm font-bold text-[var(--ax-on-accent)]">
            Guardar
          </button>
        </div>
      </div>
    </div>
  )
}
