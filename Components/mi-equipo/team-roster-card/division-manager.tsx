'use client'

import { AlertTriangle, X } from 'lucide-react'
import { useState } from 'react'
import { supabase } from '../../../lib/supabase'
import { Button, Notice, Segment } from '../ui'
import { DIVISION_OPTIONS } from '../use-team-roster/utils/utils'
import { TeamDivision } from '../use-team-roster/types'

export function DivisionManager({
  teamId,
  divisions,
  countFor,
  onClose,
  onSaved,
}: {
  teamId: string
  divisions: TeamDivision[]
  countFor: (id: string) => number
  onClose: () => void
  onSaved: (message: string) => Promise<void>
}) {
  const [draft, setDraft] = useState(() => new Set(divisions.map((division) => division.name)))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const removedWithPlayers = divisions.filter((division) => !draft.has(division.name) && countFor(division.id) > 0)
  const changed = draft.size !== divisions.length || divisions.some((division) => !draft.has(division.name))

  function toggle(name: string) {
    setDraft((current) => {
      const next = new Set(current)
      if (next.has(name)) next.delete(name)
      else next.add(name)
      return next
    })
  }

  async function save() {
    if (!supabase) return
    setSaving(true)
    setError('')
    const { error: rpcError } = await supabase.rpc('save_team_divisions', { p_team_id: teamId, p_divisions: DIVISION_OPTIONS.filter((name) => draft.has(name)) })
    setSaving(false)
    if (rpcError) {
      setError(rpcError.message)
      return
    }
    await onSaved('Las divisiones del equipo se guardaron.')
  }

  return (
    <div className="ax-drop-in rounded-[14px] border border-[var(--ax-line-strong)] bg-[var(--ax-surface-sunken)] p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[15px] font-semibold text-[var(--ax-text)]">Divisiones del equipo</p>
          <p className="mt-0.5 text-[13px] text-[var(--ax-muted)]">Activa las divisiones en las que compite el equipo.</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[var(--ax-muted)] hover:bg-[var(--ax-hover)] hover:text-[var(--ax-text)]"
        >
          <X size={16} />
        </button>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {DIVISION_OPTIONS.map((name) => (
          <Segment key={name} active={draft.has(name)} label={name} onClick={() => toggle(name)} />
        ))}
      </div>
      {removedWithPlayers.length > 0 && (
        <div className="mt-3">
          <Notice tone="warning" icon={AlertTriangle}>
            Vas a quitar {removedWithPlayers.map((division) => division.name).join(' y ')}, que tiene jugadores. Sus jugadores quedarán sin división.
          </Notice>
        </div>
      )}
      {error && (
        <div className="mt-3">
          <Notice tone="danger" icon={X}>
            {error}
          </Notice>
        </div>
      )}
      <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="ghost" onClick={onClose}>
          Cancelar
        </Button>
        <Button variant="primary" onClick={() => void save()} disabled={!changed || saving}>
          {saving ? 'Guardando…' : 'Guardar divisiones'}
        </Button>
      </div>
    </div>
  )
}
