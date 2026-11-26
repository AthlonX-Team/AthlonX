'use client'

import { Clock, Search, Send, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase'
import { Button, Card, CardHeader, EntityMark, Notice } from '../../mi-equipo/ui'
import { LockedFeature } from '../plan-ui/locked-feature'

type TeamOption = { id: string; name: string; code: string | null; logo: string | null }
type Invitation = { id: string; team_id: string; team_name: string; logo_url: string | null; athlonx_code: string | null; created_at: string }

const dayLabel = (iso: string) => new Intl.DateTimeFormat('es-PA', { day: 'numeric', month: 'short' }).format(new Date(iso))

// Las organizaciones no crean equipos: invitan equipos que ya existen. El equipo acepta desde sus
// notificaciones, se vuelve parte directa de la organización (aparece en la jerarquía) y lo sigue administrando él.
// El límite del plan cuenta los equipos afiliados y las invitaciones pendientes (create_affiliation_request).
export function OrgTeamInvitePanel({
  organizationId,
  limit,
  affiliated,
  planName,
  teamIds,
  autoFocus,
  onChanged,
}: {
  organizationId: string
  limit: number | null
  affiliated: number
  planName: string
  teamIds: string[]
  autoFocus?: boolean
  onChanged: () => void
}) {
  const [query, setQuery] = useState('')
  const [options, setOptions] = useState<TeamOption[]>([])
  const [selected, setSelected] = useState<TeamOption | null>(null)
  const [searching, setSearching] = useState(false)
  const [sending, setSending] = useState(false)
  const [invitations, setInvitations] = useState<Invitation[]>([])
  const [message, setMessage] = useState<{ tone: 'success' | 'danger'; text: string } | null>(null)

  const loadInvitations = useCallback(async () => {
    if (!supabase) return
    const { data } = await supabase.rpc('org_team_invitations', { p_org: organizationId })
    setInvitations((data ?? []) as Invitation[])
  }, [organizationId])

  useEffect(() => {
    void loadInvitations()
  }, [loadInvitations])

  const used = affiliated + invitations.length
  const full = limit !== null && used >= limit

  async function search(value: string) {
    setQuery(value)
    setSelected(null)
    if (!supabase || value.trim().length < 2) return setOptions([])
    setSearching(true)
    const { data } = await supabase.rpc('search_directory', { p_query: value.trim(), p_result_type: 'equipo', p_discipline_code: null, p_location: null, p_limit: 8 })
    setSearching(false)
    const taken = new Set([...teamIds, ...invitations.map((item) => item.team_id)])
    setOptions(
      ((data ?? []) as Array<{ entity_id: string; display_name: string; athlonx_code: string | null; avatar_url: string | null }>)
        .filter((row) => !taken.has(row.entity_id))
        .map((row) => ({ id: row.entity_id, name: row.display_name, code: row.athlonx_code, logo: row.avatar_url }))
    )
  }

  async function send() {
    if (!supabase || !selected) return
    setSending(true)
    setMessage(null)
    const { error } = await supabase.rpc('create_affiliation_request', { p_source_organization_id: organizationId, p_target_team_id: selected.id })
    setSending(false)
    if (error) return setMessage({ tone: 'danger', text: error.message })
    setMessage({ tone: 'success', text: `Invitación enviada a ${selected.name}. Aparecerá en tus equipos y en la jerarquía cuando la acepte.` })
    setSelected(null)
    setQuery('')
    setOptions([])
    await loadInvitations()
    onChanged()
  }

  async function cancel(invitation: Invitation) {
    if (!supabase) return
    const { error } = await supabase.rpc('org_cancel_team_invitation', { p_request: invitation.id })
    if (error) return setMessage({ tone: 'danger', text: error.message })
    setMessage({ tone: 'success', text: `Se canceló la invitación a ${invitation.team_name}.` })
    await loadInvitations()
  }

  return (
    <Card className="flex flex-col gap-4">
      <CardHeader
        id="invitar-equipo"
        title="Invitar equipo"
        subtitle="El equipo acepta desde sus notificaciones y lo sigue administrando su propia cuenta."
        actions={limit !== null ? <span className="text-[13px] font-semibold tabular-nums text-[var(--ax-text-secondary)]">{used} de {limit}</span> : undefined}
      />

      {full ? (
        <LockedFeature label={`Tu plan ${planName} permite ${limit} ${limit === 1 ? 'equipo' : 'equipos'} (contando las invitaciones pendientes)`} />
      ) : (
        <div className="relative flex flex-col gap-2.5 sm:flex-row">
          <label className="flex h-10 flex-1 items-center gap-2.5 rounded-[10px] border border-[var(--ax-line-strong)] bg-[var(--ax-surface-sunken)] px-3.5 focus-within:border-[var(--ax-accent-text)]">
            <Search size={16} aria-hidden="true" className="shrink-0 text-[var(--ax-muted)]" />
            <span className="sr-only">Buscar equipo</span>
            <input
              autoFocus={autoFocus}
              value={selected?.name ?? query}
              onChange={(event) => void search(event.target.value)}
              className="w-full bg-transparent text-sm text-[var(--ax-text)] outline-none placeholder:text-[var(--ax-muted)]"
              placeholder="Nombre del equipo o AX-EQP-..."
            />
          </label>
          <Button variant="primary" icon={Send} disabled={!selected || sending} onClick={() => void send()}>
            {sending ? 'Enviando…' : 'Enviar invitación'}
          </Button>
          {!selected && query.trim().length >= 2 && (
            <div className="absolute left-0 right-0 top-12 z-10 overflow-hidden rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] shadow-[var(--ax-shadow-pop)] sm:right-[180px]">
              {searching && <p className="px-4 py-3 text-sm text-[var(--ax-muted)]">Buscando equipos…</p>}
              {!searching &&
                options.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => {
                      setSelected(option)
                      setOptions([])
                    }}
                    className="flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left hover:bg-[var(--ax-hover)]"
                  >
                    <EntityMark name={option.name} src={option.logo} size={40} />
                    <span className="min-w-0">
                      <strong className="block truncate text-sm text-[var(--ax-text)]">{option.name}</strong>
                      <span className="text-xs text-[var(--ax-muted)]">{option.code ?? 'Equipo'}</span>
                    </span>
                  </button>
                ))}
              {!searching && !options.length && <p className="px-4 py-3 text-sm text-[var(--ax-muted)]">No hay equipos disponibles con ese nombre.</p>}
            </div>
          )}
        </div>
      )}

      {message && (
        <Notice tone={message.tone} icon={message.tone === 'success' ? Send : X}>
          {message.text}
        </Notice>
      )}

      {invitations.length > 0 && (
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[.12em] text-[var(--ax-muted)]">Pendientes de respuesta</p>
          <ul className="divide-y divide-[var(--ax-line)] rounded-[14px] border border-[var(--ax-line)]">
            {invitations.map((invitation) => (
              <li key={invitation.id} className="flex items-center gap-3 px-4 py-3">
                <EntityMark name={invitation.team_name} src={invitation.logo_url} size={40} />
                <span className="min-w-0 flex-1">
                  <strong className="block truncate text-sm text-[var(--ax-text)]">{invitation.team_name}</strong>
                  <span className="flex items-center gap-1.5 text-xs text-[var(--ax-muted)]">
                    <Clock size={12} aria-hidden="true" />
                    Enviada el {dayLabel(invitation.created_at)}
                  </span>
                </span>
                <Button size="sm" variant="ghost" onClick={() => void cancel(invitation)}>
                  Cancelar
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  )
}
