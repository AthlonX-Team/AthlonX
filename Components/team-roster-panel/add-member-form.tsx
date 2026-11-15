'use client'

import { Search, Send, X } from 'lucide-react'
import { FormEvent, useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { StyledSelect } from '../styled-select'
import { Candidate, MemberRole, RosterMember } from './types'
import { memberKey, roleNames } from './utils'
import { AddMemberCandidates } from './add-member-candidates'
import { SelectedCandidateBar } from './selected-candidate-bar'
import { StaffCargoField } from './staff-cargo-field'
import { useStaffPositions } from '../mi-equipo/use-staff-positions'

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
  const positions = useStaffPositions()
  const [query, setQuery] = useState('')
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [selected, setSelected] = useState<Candidate | null>(null)
  const [searchReady, setSearchReady] = useState(false)
  const [searchLoading, setSearchLoading] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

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

  function pickCandidate(candidate: Candidate) {
    setSelected(candidate)
    setQuery('')
    setCandidates([])
  }

  async function inviteMember(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !selected) {
      setMessage('Selecciona una persona para enviar la invitación.')
      return
    }
    if (selectedRole === 'staff' && !positions.includes(roleLabelValue)) return setMessage('Elige el cargo del staff.')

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
    <form onSubmit={inviteMember} className="rounded-xl border border-[var(--ax-accent-line)] bg-[var(--ax-surface-raised)] p-4">
      <div className="grid gap-4 sm:grid-cols-[220px_1fr]">
        <StyledSelect
          label="Rol"
          value={selectedRole}
          onChange={(value) => {
            setSelectedRole(value as MemberRole)
            setRoleLabelValue(value === 'staff' ? (positions[0] ?? '') : roleNames[value as MemberRole])
          }}
          options={allowedRoles.map((role) => ({ value: role, label: roleNames[role] }))}
        />
        <StaffCargoField
          role={selectedRole}
          value={roleLabelValue}
          onChange={setRoleLabelValue}
          positions={positions}
          label="Cargo o etiqueta visible"
          labelClassName="block text-sm font-semibold"
          inputClassName={[
            'mt-2 h-11 w-full rounded-lg border border-[var(--ax-line-strong)] bg-[var(--ax-surface-raised)] px-3',
            'text-[var(--ax-text)] outline-none placeholder:text-[var(--ax-muted)] focus:border-[var(--ax-accent)]',
          ].join(' ')}
        />
      </div>

      <label className="mt-4 block text-sm font-semibold">
        Buscar persona registrada
        <div className="relative mt-2">
          <div className="flex items-center gap-3 rounded-lg border border-[var(--ax-line-strong)] bg-[var(--ax-surface-raised)] px-3 py-2.5 focus-within:border-[var(--ax-accent)]">
            <Search size={17} className="shrink-0 text-[var(--ax-accent-text)]" />
            <input
              value={selected?.full_name || query}
              onChange={(event) => {
                setSelected(null)
                setQuery(event.target.value)
                setMessage('')
              }}
              className="w-full bg-transparent text-sm text-[var(--ax-text)] outline-none placeholder:text-[var(--ax-muted)]"
              placeholder="Nombre, @usuario o código AthlonX"
            />
            {selected && (
              <button type="button" onClick={() => setSelected(null)} aria-label="Quitar persona seleccionada" className="cursor-pointer text-[var(--ax-muted)] hover:text-[var(--ax-text)]">
                <X size={16} />
              </button>
            )}
          </div>

          {!selected && searchReady && <AddMemberCandidates query={query} roster={roster} selectedRole={selectedRole} candidates={candidates} searchLoading={searchLoading} onPick={pickCandidate} />}
        </div>
      </label>

      {selected && <SelectedCandidateBar name={selected.full_name} loading={loading} />}
      {message && (
        <p role="status" className="mt-3 rounded-lg bg-[var(--ax-surface-sunken)] px-3 py-2 text-xs font-semibold text-[var(--ax-text-secondary)]">
          {message}
        </p>
      )}
    </form>
  )
}
