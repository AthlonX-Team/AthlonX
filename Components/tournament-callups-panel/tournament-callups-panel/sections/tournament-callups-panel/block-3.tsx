import { UnsavedChangesDialog } from '../../../unsaved-changes-dialog';
import type { TournamentcallupspanelVm } from '../../_hooks/tournament-callups-panel-vm';

export function TournamentcallupspanelBlock3({ vm }: { vm: TournamentcallupspanelVm }) {
  const { pendingSelection, hasUnsavedChanges, handlePendingAction } = vm
  return (
    <>
      {pendingSelection && hasUnsavedChanges && (
              <UnsavedChangesDialog
                onCancel={() => void handlePendingAction('cancel')}
                onDownload={() => void handlePendingAction('download')}
                onSave={() => void handlePendingAction('save')}
              />
            )}
    </>
  )
}
