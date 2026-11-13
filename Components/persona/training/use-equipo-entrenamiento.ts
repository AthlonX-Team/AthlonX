'use client'

import { useEffect, useState } from 'react'
import { AccountContext } from '../../../lib/account-contexts/types'
import { loadAccountContexts } from '../../../lib/account-contexts/utils'
import { supabase } from '../../../lib/supabase'
import type { Division, Response, Session, Template } from './types'

// Fusiona los equipos: una persona puede ser atleta y entrenador del mismo equipo,
// y se deja una sola entrada, quedándose con el rol de entrenador si lo tiene.
function equiposUnicos(todos: AccountContext[]) {
  const porEquipo = new Map<string, AccountContext>()
  for (const c of todos) {
    const previo = porEquipo.get(c.teamId as string)
    if (!previo || (previo.role !== 'entrenador' && c.role === 'entrenador')) porEquipo.set(c.teamId as string, c)
  }
  return Array.from(porEquipo.values())
}

// Equipos de la persona y datos de un equipo: sesiones, respuestas, divisiones y plantillas.
export function useEquipoEntrenamiento(teamId: string, setTeamId: (id: string) => void) {
  const [teams, setTeams] = useState<AccountContext[]>([])
  const [role, setRole] = useState<'atleta' | 'entrenador' | null>(null)
  const [userId, setUserId] = useState('')
  const [sessions, setSessions] = useState<Session[]>([])
  const [responses, setResponses] = useState<Response[]>([])
  const [divisions, setDivisions] = useState<Division[]>([])
  const [templates, setTemplates] = useState<Template[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    async function load() {
      if (!supabase) return
      const { data } = await supabase.auth.getUser()
      if (!data.user) return
      const todos = (await loadAccountContexts(data.user.id)).filter((c) => c.contextType === 'team' && c.teamId && (c.role === 'atleta' || c.role === 'entrenador'))
      const contexts = equiposUnicos(todos)
      if (!active) return
      setUserId(data.user.id)
      setTeams(contexts)
      setTeamId(contexts[0]?.teamId ?? '')
      setRole(contexts[0]?.role === 'entrenador' ? 'entrenador' : 'atleta')
    }
    void load()
    return () => {
      active = false
    }
  }, [])

  async function refresh() {
    if (!supabase || !teamId) return
    const [{ data: rows, error: sErr }, { data: divs }, { data: tpl }] = await Promise.all([
      supabase
        .from('team_training_sessions')
        .select('id, team_id, division_id, title, starts_at, notes, calendar_event_id, occurrence_date, plan_path, plan_mime, plan_nombre, team_training_exercises(id, name, detail, position)')
        .eq('team_id', teamId)
        .order('starts_at', { ascending: false }),
      supabase.from('team_division_catalog').select('id, name').eq('team_id', teamId),
      supabase.from('team_training_templates').select('id, name, exercises, plan_path, plan_mime, plan_nombre').eq('team_id', teamId).order('created_at', { ascending: false }),
    ])
    if (sErr) {
      setError(sErr.message)
      return
    }
    const list = (rows ?? []).map((r: any) => ({ ...r, exercises: [...(r.team_training_exercises ?? [])].sort((a: any, b: any) => a.position - b.position) })) as Session[]
    setSessions(list)
    setDivisions((divs ?? []) as Division[])
    setTemplates((tpl ?? []) as Template[])
    const ids = list.map((s) => s.id)
    if (ids.length) {
      const { data: resp } = await supabase.from('team_training_responses').select('session_id, user_id, status').in('session_id', ids)
      setResponses((resp ?? []) as Response[])
    } else setResponses([])
  }

  return {
    teams,
    role,
    setRole,
    userId,
    sessions,
    responses,
    divisions,
    templates,
    error,
    setError,
    refresh,
  }
}
