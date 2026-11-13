// Guardado de una actividad de equipo (o de una organización sobre un equipo).
import { supabase } from '../../../../lib/supabase'
import type { useAthleteCalendarState } from '../use-athlete-calendar-state'
import type { createAthleteAccountActions } from './account-actions'
import type { createAthleteFeedActions } from './feed-actions'
import type { createAthleteUpcomingActions } from './upcoming-actions'
import type { createAthleteRespondActions } from './respond-actions'

export function createAthleteSaveTeamEvent(
  ctx: ReturnType<typeof useAthleteCalendarState> &
    ReturnType<typeof createAthleteAccountActions> &
    ReturnType<typeof createAthleteFeedActions> &
    ReturnType<typeof createAthleteUpcomingActions> &
    ReturnType<typeof createAthleteRespondActions>
) {
  const { canRepeat, editor, message, orgReminderLimit, plantillaElegida, plantillasSesion, setEditor, setMessage, setPlantillaElegida, setSaving, team, loadAccount, loadFeed, loadUpcoming } = ctx

  async function saveTeamEvent(starts: Date, ends: Date) {
    const teamRepeat = canRepeat(editor) ? editor.repeat : 'none'
    const { data: eventoCreado, error: teamError } = await supabase.rpc('calendar_save_team_event_v4', {
      p_id: editor.id,
      p_team: team.id,
      p_title: editor.title.trim(),
      p_description: editor.description,
      p_location: editor.location,
      p_event_type: editor.eventType,
      p_starts: starts.toISOString(),
      p_ends: ends.toISOString(),
      p_division: editor.audience === 'division' ? editor.division || null : null,
      p_audience: editor.audience,
      p_audience_users: editor.audience === 'person' ? editor.personIds : null,
      p_repeat: teamRepeat,
      p_repeat_until: teamRepeat === 'none' || !editor.repeatUntil ? null : new Date(`${editor.repeatUntil}T23:59:59`).toISOString(),
      p_reminders: editor.reminders.slice(0, orgReminderLimit ?? undefined),
    })
    if (teamError) {
      setSaving(false)
      return setMessage({ tone: 'danger', text: teamError.message })
    }

    // Si se eligió una plantilla, se crea la sesión ya enlazada a este mismo evento.
    let avisoSesion = ''
    if (plantillaElegida && !editor.id && eventoCreado) {
      const plantilla = plantillasSesion.find((p) => p.id === plantillaElegida)
      if (plantilla) {
        const { error: sesionError } = await supabase.rpc('save_training_session', {
          p_team: team.id,
          p_titulo: plantilla.name,
          p_inicia: starts.toISOString(),
          p_division: editor.audience === 'division' ? editor.division || null : null,
          p_notas: null,
          p_ejercicios: plantilla.exercises ?? [],
          p_evento: eventoCreado as string,
          p_fecha: editor.date,
          p_plan_path: null,
          p_plan_mime: null,
          p_plan_nombre: null,
          p_sesion: null,
        })
        avisoSesion = sesionError ? ` La sesión no se pudo enlazar: ${sesionError.message}` : ` Se enlazó la sesión «${plantilla.name}».`
      }
    }

    setSaving(false)
    setPlantillaElegida('')
    setEditor(null)
    setMessage({ tone: 'success', text: (editor.id ? 'Evento actualizado.' : 'Evento creado en el calendario del equipo.') + avisoSesion })
    await loadAccount()
    await loadFeed()
    await loadUpcoming()
    return
  }

  return { saveTeamEvent }
}
