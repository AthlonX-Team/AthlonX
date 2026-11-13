'use client'

import { useState } from 'react'
import { supabase } from '../../../lib/supabase'
import { emptyQuestion, emptySchedule } from './constants'
import { buildSchedulePayload, questionsPayload } from './payload'
import { useDraftQuestions } from './use-draft-questions'
import { toDraft, toPanamaInput } from './helpers'
import type { Editing, FormState, Program, Schedule, SurveyForEdit } from './types'

type Deps = {
  teamId: string
  pro: boolean | null
  setError: (message: string) => void
  setMessage: (message: string) => void
  reload: () => Promise<void>
  onSinPlan: () => void
  onAbrir: () => void
}

const emptyForm: FormState = { title: '', description: '', kind: 'fija', frequency: 'mensual', anonymous: false }

// Constructor de encuestas: datos, programación, preguntas y guardado (crear o editar).
export function useSurveyBuilder({ teamId, pro, setError, setMessage, reload, onSinPlan, onAbrir }: Deps) {
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [schedule, setSchedule] = useState<Schedule>(emptySchedule)
  const [program, setProgram] = useState<Program>({ later: false, at: '' })
  const [dateDraft, setDateDraft] = useState('')
  const [editing, setEditing] = useState<Editing | null>(null)
  const drafts = useDraftQuestions()

  // Horas que lleva abierta la encuesta que se edita. Un tiempo menor la dejaría vencida.
  const elapsedHours = editing?.openSince ? (Date.now() - new Date(editing.openSince).getTime()) / 3600000 : 0

  function resetForm() {
    setForm(emptyForm)
    drafts.setQuestions([emptyQuestion()])
    setSchedule(emptySchedule)
    setProgram({ later: false, at: '' })
    setDateDraft('')
    setEditing(null)
  }

  function closeBuilder() {
    setCreating(false)
    resetForm()
  }

  function abrirNueva() {
    if (pro === false) return onSinPlan()
    setCreating(true)
  }

  function addDate() {
    if (!dateDraft) return setError('Elige una fecha.')
    if (schedule.dates.includes(dateDraft)) return setDateDraft('')
    setSchedule({ ...schedule, dates: [...schedule.dates, dateDraft].sort() })
    setDateDraft('')
  }

  // Abre el constructor con los datos de una encuesta ya creada.
  async function startEdit(id: string) {
    if (!supabase) return
    if (pro === false) return onSinPlan()
    const { data, error: editError } = await supabase.rpc('load_survey_for_edit', { p_survey: id })
    if (editError) return setError(editError.message)
    const s = data as SurveyForEdit
    const sched = s.schedule ?? {}
    setForm({ title: s.title, description: s.description ?? '', kind: s.kind, frequency: s.frequency ?? 'mensual', anonymous: s.anonymous })
    setSchedule({
      weekdays: sched.weekdays ?? [],
      monthDays: sched.month_days ?? [],
      activities: sched.activities ?? [],
      dates: sched.dates ?? [],
      sendTime: sched.send?.time ?? '08:00',
      // Las encuestas creadas antes de este campo cerraban a los 7 días.
      openHours: sched.open_hours ?? 168,
    })
    setProgram({ later: Boolean(sched.at), at: sched.at ? toPanamaInput(sched.at) : '' })
    drafts.setQuestions(s.questions.length ? s.questions.map(toDraft) : [emptyQuestion()])
    setEditing({ id, locked: s.has_responses, opened: s.has_occurrences, openSince: s.open_since })
    onAbrir()
    setError('')
    setMessage('')
    setCreating(true)
  }

  async function save() {
    if (!supabase || !teamId) return
    if (!form.title.trim()) return setError('Ponle un título a la encuesta.')
    if (form.kind === 'fija' && !form.frequency) return setError('Elige la frecuencia de la encuesta fija.')
    const sched = buildSchedulePayload(form, schedule, program)
    if (sched.error || !sched.payload) return setError(sched.error ?? 'Revisa la programación.')
    // Con respuestas, las preguntas no se envían: cambiarlas borraría lo ya respondido.
    const keepQuestions = editing?.locked === true
    const preguntas = questionsPayload(drafts.questions, keepQuestions)
    if (preguntas.error) return setError(preguntas.error)
    setError('')
    const { error: saveError } = editing
      ? await supabase.rpc('update_load_survey', {
          p_survey: editing.id,
          p_title: form.title,
          p_description: form.description || null,
          p_frequency: form.kind === 'fija' ? form.frequency : null,
          p_anonymous: form.anonymous,
          p_questions: keepQuestions ? null : preguntas.payload,
          p_schedule: sched.payload,
        })
      : await supabase.rpc('create_load_survey', {
          p_team: teamId,
          p_title: form.title,
          p_description: form.description || null,
          p_kind: form.kind,
          p_frequency: form.kind === 'fija' ? form.frequency : null,
          p_anonymous: form.anonymous,
          p_questions: preguntas.payload,
          p_schedule: sched.payload,
        })
    if (saveError) return setError(saveError.message)
    setMessage(editing ? 'Cambios guardados.' : form.kind === 'no_fija' ? (program.later ? 'Encuesta programada.' : 'Encuesta publicada.') : 'Encuesta creada.')
    closeBuilder()
    await reload()
  }

  return {
    creating,
    form,
    setForm,
    schedule,
    setSchedule,
    program,
    setProgram,
    dateDraft,
    setDateDraft,
    editing,
    elapsedHours,
    addDate,
    abrirNueva,
    closeBuilder,
    startEdit,
    save,
    ...drafts,
  }
}
