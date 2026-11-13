'use client'

import { useEffect, useState } from 'react'
import type { AccountContext } from '../../../lib/account-contexts/types'
import { loadAccountPlan, planFlag } from '../../../lib/account-plans'
import { supabase } from '../../../lib/supabase'
import { useSurveyBuilder } from './use-survey-builder'
import type { LoadSummary, SurveyRow } from './types'

// Estado de la carga del entrenador: equipo, encuestas, resumen y el constructor.
export function useCoachLoad(teams: AccountContext[]) {
  const [teamId, setTeamId] = useState(teams[0]?.teamId ?? '')
  const [pro, setPro] = useState<boolean | null>(null)
  const [surveys, setSurveys] = useState<SurveyRow[]>([])
  // Encuesta cuyas respuestas se están viendo. Se abre al hacer clic en ella.
  const [openSurvey, setOpenSurvey] = useState<string | null>(null)
  const [upgrade, setUpgrade] = useState(false)
  const [load, setLoad] = useState<LoadSummary | null>(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)

  useEffect(() => {
    void (async () => {
      if (!supabase) return
      const { data } = await supabase.auth.getUser()
      if (!data.user) return
      const plan = await loadAccountPlan('persona', data.user.id).catch(() => null)
      setPro(planFlag(plan, 'entrenador_pro'))
    })()
  }, [])

  async function loadSurveys(id: string) {
    if (!supabase || !id) return
    const { data, error: loadError } = await supabase.from('load_surveys').select('id, title, kind, frequency, anonymous').eq('team_id', id).order('created_at', { ascending: false })
    if (loadError) return setError(loadError.message)
    setSurveys((data ?? []) as SurveyRow[])
  }

  // Resumen de carga (solo encuestas fijas): promedio del equipo y de cada persona. Es parte de Pro.
  async function loadTeamSummary(id: string) {
    if (!supabase || !id || pro !== true) return setLoad(null)
    const { data, error: loadError } = await supabase.rpc('team_load_summary', { p_team: id })
    if (loadError) return setLoad(null)
    setLoad(data as LoadSummary)
  }

  const builder = useSurveyBuilder({
    teamId,
    pro,
    setError,
    setMessage,
    reload: () => loadSurveys(teamId),
    onSinPlan: () => setUpgrade(true),
    onAbrir: () => setOpenSurvey(null),
  })

  useEffect(() => {
    setOpenSurvey(null)
    void loadSurveys(teamId)
    void loadTeamSummary(teamId)
  }, [teamId, pro])

  function toggleSurvey(id: string) {
    setOpenSurvey((current) => (current === id ? null : id))
  }

  async function removeSurvey(id: string) {
    if (!supabase) return
    const { data, error: deleteError } = await supabase.from('load_surveys').delete().eq('id', id).select('id')
    if (deleteError) return setError(deleteError.message)
    if (!data || data.length === 0) return setError('No se pudo eliminar la encuesta.')
    setConfirmDelete(null)
    setOpenSurvey(null)
    setMessage('Encuesta eliminada.')
    if (builder.editing?.id === id) builder.closeBuilder()
    await loadSurveys(teamId)
  }

  return {
    teamId,
    setTeamId,
    pro,
    surveys,
    openSurvey,
    upgrade,
    load,
    error,
    message,
    confirmDelete,
    setConfirmDelete,
    toggleSurvey,
    removeSurvey,
    ...builder,
  }
}
