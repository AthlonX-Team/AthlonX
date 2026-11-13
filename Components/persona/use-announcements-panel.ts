'use client'

import { useEffect, useState } from 'react'
import { AccountContext } from '../../lib/account-contexts/types'
import { loadAccountContexts } from '../../lib/account-contexts/utils'
import { AccountPlan, loadAccountPlan, planFlag } from '../../lib/account-plans'
import { supabase } from '../../lib/supabase'

export type Division = { id: string; name: string }
export type Announcement = { id: string; team_id: string; division_id: string | null; title: string; body: string; created_at: string }

// Estado, carga y acciones del panel de anuncios del entrenador.
export function useAnnouncementsPanel() {
  const [teams, setTeams] = useState<AccountContext[]>([])
  const [teamId, setTeamId] = useState('')
  const [role, setRole] = useState<'atleta' | 'entrenador'>('atleta')
  const [plan, setPlan] = useState<AccountPlan | null>(null)
  const [userId, setUserId] = useState('')
  const [items, setItems] = useState<Announcement[]>([])
  const [views, setViews] = useState<Record<string, number>>({})
  const [divisions, setDivisions] = useState<Division[]>([])
  const [form, setForm] = useState({ title: '', body: '', division: '' })
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const isPro = planFlag(plan, 'entrenador_pro')
  const isCoach = role === 'entrenador'

  useEffect(() => {
    let active = true
    async function load() {
      if (!supabase) return
      const { data } = await supabase.auth.getUser()
      if (!data.user) return
      const [contexts, accountPlan] = await Promise.all([loadAccountContexts(data.user.id), loadAccountPlan('persona', data.user.id).catch(() => null)])
      if (!active) return
      const list = contexts.filter((c) => c.contextType === 'team' && c.teamId && (c.role === 'atleta' || c.role === 'entrenador'))
      setUserId(data.user.id)
      setTeams(list)
      setPlan(accountPlan)
      setTeamId(list[0]?.teamId ?? '')
      setRole(list[0]?.role === 'entrenador' ? 'entrenador' : 'atleta')
    }
    void load()
    return () => {
      active = false
    }
  }, [])

  async function refresh() {
    if (!supabase || !teamId) return
    const [{ data: rows, error: aErr }, { data: divs }] = await Promise.all([
      supabase.from('team_announcements').select('id, team_id, division_id, title, body, created_at').eq('team_id', teamId).order('created_at', { ascending: false }),
      supabase.from('team_division_catalog').select('id, name').eq('team_id', teamId),
    ])
    if (aErr) return setError(aErr.message)
    const list = (rows ?? []) as Announcement[]
    setItems(list)
    setDivisions((divs ?? []) as Division[])
    if (isCoach && list.length) {
      const { data: v } = await supabase
        .from('team_announcement_views')
        .select('announcement_id')
        .in(
          'announcement_id',
          list.map((a) => a.id)
        )
      const counts: Record<string, number> = {}
      for (const row of (v ?? []) as Array<{ announcement_id: string }>) counts[row.announcement_id] = (counts[row.announcement_id] ?? 0) + 1
      setViews(counts)
    } else if (!isCoach && list.length && userId) {
      // Registra la lectura de los anuncios que el atleta ya vio en la pantalla.
      await supabase.from('team_announcement_views').upsert(
        list.map((a) => ({ announcement_id: a.id, user_id: userId })),
        { onConflict: 'announcement_id,user_id', ignoreDuplicates: true }
      )
    }
  }

  useEffect(() => {
    void refresh()
  }, [teamId, role, userId]) // eslint-disable-line react-hooks/exhaustive-deps

  async function publish() {
    if (!supabase || !teamId) return
    if (!form.title.trim() || !form.body.trim()) return setError('Pon un título y el mensaje del anuncio.')
    const { error: iErr } = await supabase
      .from('team_announcements')
      .insert({ team_id: teamId, division_id: form.division || null, title: form.title.trim(), body: form.body.trim(), created_by: userId })
    if (iErr) return setError(iErr.message)
    setForm({ title: '', body: '', division: '' })
    setError('')
    setMessage('Anuncio publicado.')
    await refresh()
  }

  return {
    teams,
    setTeams,
    teamId,
    setTeamId,
    role,
    setRole,
    plan,
    setPlan,
    userId,
    setUserId,
    items,
    setItems,
    views,
    setViews,
    divisions,
    setDivisions,
    form,
    setForm,
    error,
    setError,
    message,
    setMessage,
    isPro,
    isCoach,
    refresh,
    publish,
  }
}
