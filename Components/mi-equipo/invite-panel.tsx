'use client'

import { Check, Layers, Send, X } from 'lucide-react'
import { FormEvent, useEffect, useMemo, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { Button, FieldLabel, Notice, Select, cx, inputClass } from './ui'
import { MemberRole, TeamDivision, TeamMember } from './use-team-roster/types'
import { announceTeamChange, roleNames } from './use-team-roster/utils/utils'
import { InviteCandidate, useInviteSearch } from './invite-candidates'
import { InvitePersonSearch } from './invite-person-search'
import { useStaffPositions } from './use-staff-positions'

const invitableRoles: MemberRole[] = ['atleta', 'entrenador', 'staff', 'directivo']

// Formulario de invitación del rediseño. Directivo se invita al equipo; el resto de roles,
// a una división (así el atleta aceptado entra a la plantilla de esa división).
export function InvitePanel({
  teamId,
  divisions,
  members,
  title,
  roles = invitableRoles,
  defaultRole = 'atleta',
  defaultDivisionId,
  onClose,
  onSent,
}: {
  teamId: string
  divisions: TeamDivision[]
  members: TeamMember[]
  title: string
  roles?: MemberRole[]
  defaultRole?: MemberRole
  defaultDivisionId?: string | null
  onClose: () => void
  onSent: () => void
}) {
  const [role, setRole] = useState<MemberRole>(defaultRole)
  const [divisionId, setDivisionId] = useState(defaultDivisionId || divisions[0]?.id || '')
  const [roleLabel, setRoleLabel] = useState(roleNames[defaultRole])
  const positions = useStaffPositions()
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<InviteCandidate | null>(null)
  const [sending, setSending] = useState(false)
  const [message, setMessage] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null)
  const { candidates, searching } = useInviteSearch(query, selected, setMessage)
  const needsDivision = role !== 'directivo'
  // A un jugador de la plantilla no se le pide cargo: siempre es Jugador. Los demás roles sí tienen cargo visible.
  const showRoleLabel = role !== 'atleta'
  const columns = (roles.length > 1 ? 1 : 0) + 1 + (showRoleLabel ? 1 : 0)

  // El staff elige su cargo de la lista; los demás roles parten del nombre del rol.
  useEffect(() => {
    setRoleLabel(role === 'staff' ? (positions[0] ?? '') : roleNames[role])
  }, [role, positions])

  const taken = useMemo(
    () => new Set(members.filter((member) => member.role === role && (!needsDivision || member.division_id === divisionId)).map((member) => member.user_id)),
    [members, role, divisionId, needsDivision]
  )

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || !selected) return
    if (needsDivision && !divisionId) {
      setMessage({ tone: 'danger', text: 'Elige la división a la que se une la persona.' })
      return
    }
    setSending(true)
    setMessage(null)
    const { error } = needsDivision
      ? await supabase.rpc('create_team_division_member_invitation', {
          p_target_user_id: selected.id,
          p_source_team_id: teamId,
          p_division_id: divisionId,
          p_role: role,
          p_role_label: roleLabel,
        })
      : await supabase.rpc('create_team_member_invitation', { p_target_user_id: selected.id, p_source_team_id: teamId, p_role: role, p_role_label: roleLabel })
    setSending(false)
    if (error) {
      setMessage({ tone: 'danger', text: error.message })
      return
    }
    setMessage({ tone: 'success', text: `Invitación enviada a ${selected.full_name}. Debe aceptarla desde Notificaciones.` })
    setSelected(null)
    setQuery('')
    announceTeamChange()
    onSent()
  }

  return (
    <form onSubmit={(event) => void submit(event)} className="@container ax-drop-in rounded-[14px] border border-[var(--ax-line-strong)] bg-[var(--ax-surface-sunken)] p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[15px] font-semibold text-[var(--ax-text)]">{title}</p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[var(--ax-muted)] hover:bg-[var(--ax-hover)] hover:text-[var(--ax-text)]"
        >
          <X size={16} />
        </button>
      </div>
      {/* Las columnas dependen del ancho del panel (no de la pantalla): en la columna angosta van una debajo de otra. */}
      <div className={cx('mt-4 grid gap-3', columns === 3 ? '@xl:grid-cols-3' : columns === 2 ? '@md:grid-cols-2' : 'grid-cols-1')}>
        {roles.length > 1 && (
          <Select label="Rol" value={role} onChange={(value) => setRole(value as MemberRole)} options={roles.map((item) => ({ value: item, label: roleNames[item] }))} />
        )}
        {needsDivision ? (
          <Select
            label="División"
            value={divisionId}
            onChange={setDivisionId}
            placeholder="Sin divisiones"
            disabled={!divisions.length}
            options={divisions.map((division) => ({ value: division.id, label: division.name }))}
          />
        ) : (
          <div className="hidden @md:block" />
        )}
        {role === 'staff' && (
          <Select label="Cargo" value={roleLabel} onChange={setRoleLabel} placeholder="Elegir cargo" options={positions.map((name) => ({ value: name, label: name }))} />
        )}
        {showRoleLabel && role !== 'staff' && (
          <label className="block min-w-0">
            <FieldLabel>Cargo visible</FieldLabel>
            <input value={roleLabel} onChange={(event) => setRoleLabel(event.target.value)} placeholder="Ej. Preparador físico" className={inputClass} />
          </label>
        )}
      </div>
      {needsDivision && !divisions.length && (
        <div className="mt-3">
          <Notice tone="warning" icon={Layers}>
            Este equipo todavía no tiene divisiones. Crea una en Plantilla → Divisiones para invitar jugadores, entrenadores o staff. Los directivos no necesitan división.
          </Notice>
        </div>
      )}
      <InvitePersonSearch
        selected={selected}
        query={query}
        setQuery={setQuery}
        setSelected={setSelected}
        setMessage={setMessage}
        searching={searching}
        candidates={candidates}
        taken={taken}
      />
      {message && (
        <div className="mt-3">
          <Notice tone={message.tone} icon={message.tone === 'success' ? Check : X}>
            {message.text}
          </Notice>
        </div>
      )}
      <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="ghost" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" variant="primary" icon={Send} disabled={!selected || sending || (needsDivision && !divisions.length) || (role === 'staff' && !positions.includes(roleLabel))}>
          {sending ? 'Enviando…' : 'Enviar invitación'}
        </Button>
      </div>
    </form>
  )
}
