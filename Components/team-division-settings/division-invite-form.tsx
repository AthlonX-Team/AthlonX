'use client'

import { Search, Send, X } from 'lucide-react'
import { FormEvent, useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { Candidate, DivisionMember, EditableDivisionRole } from './types'
import { roleNames } from './utils'
import { DivisionCandidateList } from './division-candidate-list'

export function DivisionInviteForm({ teamId, divisionId, members, role, onSent }: { teamId: string; divisionId: string; members: DivisionMember[]; role: EditableDivisionRole; onSent: () => void }) {
  const [selectedRole, setSelectedRole] = useState<EditableDivisionRole>(role)
  const [roleLabelValue, setRoleLabelValue] = useState(roleNames[role])
  const [query, setQuery] = useState('')
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [selected, setSelected] = useState<Candidate | null>(null)
  const [searchReady, setSearchReady] = useState(false)
  const [searchLoading, setSearchLoading] = useState(false)
  const [sending, setSending] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    setRoleLabelValue(roleNames[selectedRole])
  }, [selectedRole])

  useEffect(() => {
    let active = true
    async function searchMembers() {
      if (!supabase || selected || !query.trim()) {
        setCandidates([])
        setSearchReady(false)
        return
      }
      setSearchLoading(true)
      const { data, error } = await supabase.rpc('search_invitable_team_members', { p_query: query.trim(), p_limit: 20 })
      if (!active) return
      setSearchLoading(false)
      if (error) {
        setMessage(error.message)
        setCandidates([])
        setSearchReady(false)
        return
      }
      const existing = new Set(members.filter((member) => member.role === selectedRole && member.division_id === divisionId).map((member) => member.user_id))
      setCandidates(((data ?? []) as Candidate[]).filter((candidate) => !existing.has(candidate.id)))
      setSearchReady(true)
    }
    void searchMembers()
    return () => {
      active = false
    }
  }, [query, selected, selectedRole, divisionId, members])

  function pickCandidate(candidate: Candidate) {
    setSelected(candidate)
    setQuery('')
    setCandidates([])
  }

  async function sendInvitation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !selected) {
      setMessage('Selecciona una persona para enviar la invitación.')
      return
    }
    setSending(true)
    setMessage('')
    const { error } = await supabase.rpc('create_team_division_member_invitation', {
      p_target_user_id: selected.id,
      p_source_team_id: teamId,
      p_division_id: divisionId,
      p_role: selectedRole,
      p_role_label: roleLabelValue,
    })
    setSending(false)
    if (error) {
      setMessage(error.message)
      return
    }
    setSelected(null)
    setQuery('')
    setCandidates([])
    setMessage('Invitación enviada. La persona deberá aceptarla desde Notificaciones.')
    onSent()
  }

  return (
    <form onSubmit={(event) => void sendInvitation(event)} className="mt-4 rounded-xl border border-[#b4ff45]/25 bg-[#b4ff45]/5 p-3">
      <div className="grid gap-3 sm:grid-cols-[150px_1fr]">
        {role !== 'atleta' && (
          <label className="text-xs font-bold text-slate-300">
            Rol
            <select
              value={selectedRole}
              onChange={(event) => setSelectedRole(event.target.value as EditableDivisionRole)}
              className="mt-1 h-10 w-full rounded-lg border border-[#31556b] bg-[#071d2c] px-2 text-xs text-white outline-none focus:border-[#b4ff45]"
            >
              <option value="entrenador">Entrenador</option>
              <option value="staff">Staff</option>
            </select>
          </label>
        )}
        <label className="text-xs font-bold text-slate-300">
          {role === 'atleta' ? 'Buscar jugador' : 'Cargo o etiqueta'}
          {role !== 'atleta' && (
            <input
              value={roleLabelValue}
              onChange={(event) => setRoleLabelValue(event.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-[#31556b] bg-[#071d2c] px-2 text-xs text-white outline-none focus:border-[#b4ff45]"
              placeholder="Ej. Head Coach"
            />
          )}
          <div className="relative mt-1">
            <div className="flex items-center gap-2 rounded-lg border border-[#31556b] bg-[#071d2c] px-2 py-2 focus-within:border-[#b4ff45]">
              <Search size={15} className="shrink-0 text-[#b4ff45]" />
              <input
                value={selected?.full_name || query}
                onChange={(event) => {
                  setSelected(null)
                  setQuery(event.target.value)
                  setMessage('')
                }}
                className="w-full bg-transparent text-xs text-white outline-none placeholder:text-slate-500"
                placeholder="Nombre, @usuario o código"
              />
              {selected && (
                <button type="button" onClick={() => setSelected(null)} aria-label="Quitar selección" className="cursor-pointer text-slate-400">
                  <X size={14} />
                </button>
              )}
            </div>
            {!selected && searchReady && <DivisionCandidateList searchLoading={searchLoading} candidates={candidates} onPick={pickCandidate} />}
          </div>
        </label>
      </div>
      {selected && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-[#d8ffb6]">
            Seleccionado: <strong>{selected.full_name}</strong>
          </p>
          <button type="submit" disabled={sending} className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-[#b4ff45] px-3 py-2 text-xs font-bold text-[#07131e] disabled:opacity-60">
            <Send size={13} />
            {sending ? 'Enviando...' : 'Enviar invitación'}
          </button>
        </div>
      )}
      {message && (
        <p role="status" className="mt-2 text-[11px] font-semibold text-slate-300">
          {message}
        </p>
      )}
    </form>
  )
}
