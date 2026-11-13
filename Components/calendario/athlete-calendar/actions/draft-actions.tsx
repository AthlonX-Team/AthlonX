import { reminderTypeKey } from '../../../../lib/reminders'
import { formatTime } from '../../../../lib/athlete-calendar'
import { downloadCsv, printReport } from '../../../organizacion/plan-ui/utils'
import { Editor } from '../types'
import type { useAthleteCalendarState } from '../use-athlete-calendar-state'
import type { createAthleteAccountActions } from './account-actions'
import type { createAthleteFeedActions } from './feed-actions'
import type { createAthleteUpcomingActions } from './upcoming-actions'
import type { createAthleteRespondActions } from './respond-actions'
import type { createAthleteSaveEditor } from './save-editor'

export function createAthleteDraftActions(
  ctx: ReturnType<typeof useAthleteCalendarState> &
    ReturnType<typeof createAthleteAccountActions> &
    ReturnType<typeof createAthleteFeedActions> &
    ReturnType<typeof createAthleteUpcomingActions> &
    ReturnType<typeof createAthleteRespondActions> &
    ReturnType<typeof createAthleteSaveEditor>
) {
  const { editor, isMgmt, orgReminderLimit, parkedDraft, plan, reminderDefaults, setEditor, setEditorMinimized, setMessage, setParkedDraft, unlimited, visible, organization, team } = ctx

  function exportOrg() {
    const header = ['Fecha', 'Inicio', 'Fin', 'Evento', 'Calendario', 'Lugar']
    const rows = visible.map((item) => [
      new Date(item.starts_at).toLocaleDateString('es-PA'),
      formatTime(item.starts_at),
      formatTime(item.ends_at),
      item.title,
      item.owner_name ?? '',
      item.location ?? '',
    ])
    downloadCsv('calendario.csv', header, rows)
    printReport(`Calendario · ${organization?.name ?? team?.name ?? ''}`, header, rows)
  }

  // Abre un formulario sin tirar el que está abierto: el anterior queda aparcado y se puede reanudar.
  function openDraft(next: Editor) {
    if (editor && (!next.id || editor.id !== next.id)) setParkedDraft(editor)
    setEditor(next)
    setMessage(null)
  }

  function resumeParkedDraft() {
    const parked = parkedDraft
    setParkedDraft(editor)
    setEditor(parked)
    setEditorMinimized(false)
  }

  // Recordatorios por defecto de Mi perfil para este tipo de evento; el plan limita cuántos se aplican.
  function defaultRemindersFor(eventType: string) {
    const list = reminderDefaults[reminderTypeKey(eventType)] ?? reminderDefaults.general ?? []
    return list.slice(0, isMgmt ? (orgReminderLimit ?? undefined) : unlimited ? undefined : 1)
  }

  // Plantillas de sesión del entrenador, para enlazar una al crear la actividad.
  // Así no tiene que ir a Entrenamiento a repetir el plan.

  return {
    exportOrg,
    openDraft,
    resumeParkedDraft,
    defaultRemindersFor,
  }
}
