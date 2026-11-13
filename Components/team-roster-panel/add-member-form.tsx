'use client'

import { Search, Send, X } from 'lucide-react'
import { FormEvent, useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { StyledSelect } from '../styled-select'
import { Candidate, MemberRole, RosterMember } from './types'
import { memberKey, roleNames } from './utils'

export function AddMemberForm({
  teamId,
  initialRole,
  allowedRoles,
  roster,
  onDone,
}: {
  teamId: string
  initialRole: MemberRole
  allowedRoles: MemberRole[]
  roster: RosterMember[]
  onDone: () => void
}) {
  const [selectedRole, setSelectedRole] = useState<MemberRole>(initialRole)
  const [roleLabelValue, setRoleLabelValue] = useState(roleNames[initialRole])
  const [query, setQuery] = useState('')
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [selected, setSelected] = useState<Candidate | null>(null)
  const [searchReady, setSearchReady] = useState(false)
  const [searchLoading, setSearchLoading] = useState(false)
  const [loading, setLoading] = useState(false)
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
      const { data, error } = await supabase.rpc('search_invitable_team_members', {
        p_query: query.trim(),
        p_limit: 50,
      })

      if (!active) return

      setSearchLoading(false)
      if (error) {
        setCandidates([])
        setSearchReady(false)
        setMessage(error.message)
        return
      }

      const existingKeys = new Set(roster.filter((member) => member.role === selectedRole).map((member) => memberKey(member)))
      setCandidates(((data ?? []) as Candidate[]).filter((candidate) => !existingKeys.has(`${candidate.id}-${selectedRole}`)))
      setSearchReady(true)
    }

    void searchMembers()

    return () => {
      active = false
    }
  }, [query, roster, selected, selectedRole])

  const normalizedQuery = query.trim().replace(/^@/, '').toLowerCase()
  const linkedMatches = normalizedQuery
    ? roster.filter((member) => member.role === selectedRole && [member.full_name, member.username, member.athlonx_code].some((value) => value?.toLowerCase().includes(normalizedQuery)))
    : []

  async function inviteMember(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !selected) {
      setMessage('Selecciona una persona para enviar la invitación.')
      return
    }

    setLoading(true)
    setMessage('')
    const { error } = await supabase.rpc('create_team_member_invitation', {
      p_target_user_id: selected.id,
      p_source_team_id: teamId,
      p_role: selectedRole,
      p_role_label: roleLabelValue,
    })

    if (error) {
      setMessage(error.message)
      setLoading(false)
      return
    }

    setMessage('Invitación enviada. La persona deberá aceptarla desde Notificaciones.')
    setSelected(null)
    setQuery('')
    setCandidates([])
    setLoading(false)
    onDone()
  }

  return (
    <form onSubmit={inviteMember} className="rounded-xl border border-[#b4ff45]/30 bg-[#0d2730] p-4">
      <div className="grid gap-4 sm:grid-cols-[220px_1fr]">
        <StyledSelect label="Rol" value={selectedRole} onChange={(value) => setSelectedRole(value as MemberRole)} options={allowedRoles.map((role) => ({ value: role, label: roleNames[role] }))} />
        <label className="block text-sm font-semibold">
          Cargo o etiqueta visible
          <input
            value={roleLabelValue}
            onChange={(event) => setRoleLabelValue(event.target.value)}
            placeholder="Ej. Preparador físico"
            className="mt-2 h-11 w-full rounded-lg border border-[#31556b] bg-[#071d2c] px-3 text-white outline-none placeholder:text-slate-500 focus:border-[#b4ff45]"
          />
        </label>
      </div>

      <label className="mt-4 block text-sm font-semibold">
        Buscar persona registrada
        <div className="relative mt-2">
          <div className="flex items-center gap-3 rounded-lg border border-[#31556b] bg-[#071d2c] px-3 py-2.5 focus-within:border-[#b4ff45]">
            <Search size={17} className="shrink-0 text-[#b4ff45]" />
            <input
              value={selected?.full_name || query}
              onChange={(event) => {
                setSelected(null)
                setQuery(event.target.value)
                setMessage('')
              }}
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
              placeholder="Nombre, @usuario o código AthlonX"
            />
            {selected && (
              <button type="button" onClick={() => setSelected(null)} aria-label="Quitar persona seleccionada" className="cursor-pointer text-slate-400 hover:text-white">
                <X size={16} />
              </button>
            )}
          </div>

          {!selected && searchReady && (
            <div className="absolute left-0 right-0 top-12 z-30 overflow-hidden rounded-lg border border-[#31556b] bg-[#0d1d2b] shadow-2xl">
              {searchLoading ? (
                <p className="px-3 py-3 text-sm text-slate-500">Buscando personas...</p>
              ) : candidates.length ? (
                candidates.map((candidate) => (
                  <button
                    key={candidate.id}
                    type="button"
                    onClick={() => {
                      setSelected(candidate)
                      setQuery('')
                      setCandidates([])
                    }}
                    className="flex w-full cursor-pointer items-center gap-3 px-3 py-3 text-left hover:bg-white/5"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#b4ff45] text-sm font-bold text-[#07131e]">
                      {candidate.avatar_url ? <img src={candidate.avatar_url} alt="" className="h-full w-full object-cover" /> : candidate.full_name.slice(0, 1).toUpperCase()}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-white">{candidate.full_name}</span>
                      <span className="block truncate text-xs text-slate-400">
                        {candidate.username ? `@${candidate.username}` : 'Sin usuario'} · {candidate.athlonx_code || 'Código pendiente'}
                      </span>
                    </span>
                  </button>
                ))
              ) : linkedMatches.length ? (
                <p className="px-3 py-3 text-sm text-slate-400">{linkedMatches[0].full_name} ya tiene este rol en el equipo.</p>
              ) : (
                <p className="px-3 py-3 text-sm text-slate-500">No hay personas disponibles con ese criterio.</p>
              )}
            </div>
          )}
        </div>
      </label>

      {selected && (
        <div className="mt-3 flex flex-col gap-3 rounded-lg border border-[#b4ff45]/30 bg-[#b4ff45]/5 p-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-[#dcffb6]">
            Persona seleccionada: <strong>{selected.full_name}</strong>
          </p>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#b4ff45] px-4 py-2 text-sm font-bold text-[#07131e] disabled:cursor-wait disabled:opacity-60"
          >
            <Send size={15} />
            {loading ? 'Enviando...' : 'Enviar invitación'}
          </button>
        </div>
      )}
      {message && (
        <p role="status" className="mt-3 rounded-lg bg-[#07131e] px-3 py-2 text-xs font-semibold text-slate-300">
          {message}
        </p>
      )}
    </form>
  )
}
