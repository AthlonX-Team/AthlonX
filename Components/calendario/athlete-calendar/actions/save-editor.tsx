import { supabase } from '../../../../lib/supabase'
import type { useAthleteCalendarState } from '../use-athlete-calendar-state'
import type { createAthleteAccountActions } from './account-actions'
import type { createAthleteFeedActions } from './feed-actions'
import type { createAthleteUpcomingActions } from './upcoming-actions'
import type { createAthleteRespondActions } from './respond-actions'
import { createAthleteSaveTeamEvent } from './save-team-event'

export function createAthleteSaveEditor(
  ctx: ReturnType<typeof useAthleteCalendarState> &
    ReturnType<typeof createAthleteAccountActions> &
    ReturnType<typeof createAthleteFeedActions> &
    ReturnType<typeof createAthleteUpcomingActions> &
    ReturnType<typeof createAthleteRespondActions>
) {
  const {
    canRepeat,
    defaultPersonalId,
    editor,
    loadAccount,
    loadFeed,
    loadUpcoming,
    message,
    orgFlag,
    orgReminderLimit,
    personalRepeatAllowed,
    plan,
    plantillaElegida,
    plantillasSesion,
    setEditor,
    setMessage,
    setPlantillaElegida,
    setSaving,
    types,
    unlimited,
    userId,
    visible,
    organization,
    team,
  } = ctx
  const { saveTeamEvent } = createAthleteSaveTeamEvent(ctx)

  async function saveEditor() {
    if (!editor || !supabase || !plan) return
    if (!editor.title.trim()) return setMessage({ tone: 'danger', text: 'La actividad necesita un título.' })
    const starts = new Date(`${editor.date}T${editor.start}`)
    const ends = new Date(`${editor.date}T${editor.end}`)
    if (Number.isNaN(starts.getTime()) || Number.isNaN(ends.getTime()) || ends < starts) {
      return setMessage({ tone: 'danger', text: 'Revisa la fecha y la hora: el fin debe ser posterior al inicio.' })
    }
    setSaving(true)
    setMessage(null)
    if (team && editor.audience === 'person' && editor.personIds.length === 0) {
      return setMessage({ tone: 'danger', text: 'Elige al menos una persona para este evento.' })
    }
    if (team) return saveTeamEvent(starts, ends)
    if (organization && userId && editor.scope !== organization.id) {
      const { error: teamError } = await supabase.rpc('calendar_org_save_team_event', {
        p_org: organization.id,
        p_id: editor.id,
        p_team: editor.scope,
        p_title: editor.title.trim(),
        p_description: editor.description,
        p_location: editor.location,
        p_event_type: editor.eventType,
        p_starts: starts.toISOString(),
        p_ends: ends.toISOString(),
      })
      setSaving(false)
      if (teamError) return setMessage({ tone: 'danger', text: teamError.message })
      setEditor(null)
      setMessage({ tone: 'success', text: editor.id ? 'Evento del equipo actualizado.' : 'Evento creado en el calendario del equipo.' })
      await loadFeed()
      await loadUpcoming()
      return
    }
    if (organization && userId) {
      const orgRepeat = orgFlag('repetir_eventos') ? editor.repeat : 'none'
      const row = {
        title: editor.title.trim(),
        description: editor.description || null,
        location: editor.location || null,
        event_type: editor.eventType,
        starts_at: starts.toISOString(),
        ends_at: ends.toISOString(),
        all_day: false,
        repeat_rule: orgRepeat,
        repeat_until: orgRepeat === 'none' || !editor.repeatUntil ? null : new Date(`${editor.repeatUntil}T23:59:59`).toISOString(),
        reminder_minutes: editor.reminders.slice(0, orgReminderLimit ?? undefined),
      }
      const { error: orgError } = editor.id
        ? await supabase.from('organization_calendar_events').update(row).eq('id', editor.id)
        : await supabase.from('organization_calendar_events').insert({ ...row, organization_id: organization.id, created_by: userId })
      setSaving(false)
      if (orgError) return setMessage({ tone: 'danger', text: orgError.message })
      setEditor(null)
      setMessage({ tone: 'success', text: editor.id ? 'Evento actualizado.' : 'Evento creado en el calendario de la organización.' })
      await loadAccount()
      await loadFeed()
      await loadUpcoming()
      return
    }
    if (editor.scope !== 'personal') {
      const { error: teamError } = await supabase.rpc('calendar_save_team_event', {
        p_id: editor.id,
        p_team: editor.scope,
        p_title: editor.title.trim(),
        p_description: editor.description,
        p_location: editor.location,
        p_event_type: editor.eventType,
        p_starts: starts.toISOString(),
        p_ends: ends.toISOString(),
        p_all_day: false,
      })
      setSaving(false)
      if (teamError) return setMessage({ tone: 'danger', text: teamError.message })
      setEditor(null)
      setMessage({ tone: 'success', text: editor.id ? 'Evento del equipo actualizado.' : 'Evento creado en el calendario del equipo.' })
      await loadFeed()
      await loadUpcoming()
      return
    }
    const repeat = personalRepeatAllowed ? editor.repeat : 'none'
    const { error } = await supabase.rpc('calendar_save_personal_activity', {
      p_id: editor.id,
      p_title: editor.title.trim(),
      p_description: editor.description,
      p_location: editor.location,
      p_event_type: types.find((type) => type.id === (editor.typeId ?? defaultPersonalId))?.category ?? 'personal',
      p_type_id: editor.typeId ?? defaultPersonalId,
      p_starts: starts.toISOString(),
      p_ends: ends.toISOString(),
      p_all_day: false,
      p_repeat: repeat,
      p_repeat_until: repeat === 'none' || !editor.repeatUntil ? null : new Date(`${editor.repeatUntil}T23:59:59`).toISOString(),
      p_reminders: editor.reminders.slice(0, unlimited ? undefined : 1),
    })
    setSaving(false)
    if (error) return setMessage({ tone: 'danger', text: error.message })
    setEditor(null)
    setMessage({ tone: 'success', text: editor.id ? 'Actividad actualizada.' : 'Actividad creada.' })
    await loadAccount()
    await loadFeed()
    await loadUpcoming()
  }

  // Exportar (organización, Pro): CSV del periodo visible y PDF por la impresión del navegador.

  return {
    saveEditor,
  }
}
