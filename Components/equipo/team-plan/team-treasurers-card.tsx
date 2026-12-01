'use client'

import { Info } from 'lucide-react'
import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase'
import { Button, FieldLabel, Notice, inputClass } from '../../mi-equipo/ui'
import { Card } from '../../mi-perfil/ui'
import { LockedFeature } from '../../organizacion/plan-ui/locked-feature'
import { useTeamUsage } from './utils'

export function TeamTreasurersCard({ teamId, members, canEdit }: { teamId: string; members: Array<{ userId: string; fullName: string }>; canEdit: boolean }) {
  const { usage, reload } = useTeamUsage(teamId)
  const [rows, setRows] = useState<Array<{ user_id: string }>>([])
  const [selected, setSelected] = useState('')
  const [error, setError] = useState('')

  async function load() {
    if (!supabase) return
    const { data } = await supabase.from('team_treasurers').select('user_id').eq('team_id', teamId)
    setRows((data ?? []) as Array<{ user_id: string }>)
  }
  useEffect(() => {
    void load()
  }, [teamId])

  async function add() {
    if (!supabase || !selected) return
    const { error: insertError } = await supabase.from('team_treasurers').insert({ team_id: teamId, user_id: selected })
    if (insertError) return setError(insertError.message)
    setSelected('')
    setError('')
    await load()
    await reload()
  }
  async function remove(userId: string) {
    if (!supabase) return
    const { error: deleteError } = await supabase.from('team_treasurers').delete().eq('team_id', teamId).eq('user_id', userId)
    if (deleteError) return setError(deleteError.message)
    await load()
    await reload()
  }

  const nameOf = (id: string) => members.find((m) => m.userId === id)?.fullName ?? 'Persona del equipo'
  const available = members.filter((m) => !rows.some((r) => r.user_id === m.userId))
  const limit = usage ? (usage.limits?.tesoreros ?? null) : undefined
  const full = limit !== null && limit !== undefined && rows.length >= limit

  return (
    <Card title="Tesoreros" description="Ven y registran las finanzas del equipo. Solo se le da el permiso a una persona del staff; si deja de serlo, lo pierde.">
      {/* `members` trae solo al staff activo del equipo; la base vuelve a comprobarlo al dar el permiso. */}
      {rows.length === 0 && <p className="text-sm text-[var(--ax-muted)]">Todavía no hay tesoreros.</p>}
      {rows.map((row) => (
        <div key={row.user_id} className="flex items-center justify-between gap-3 border-t border-[var(--ax-line)] pt-3">
          <span className="text-sm font-semibold text-[var(--ax-text)]">{nameOf(row.user_id)}</span>
          {canEdit && (
            <Button size="sm" variant="secondary" onClick={() => void remove(row.user_id)}>
              Quitar
            </Button>
          )}
        </div>
      ))}
      {canEdit && !full && available.length > 0 && (
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end">
          <label className="block flex-1">
            <FieldLabel>Agregar tesorero</FieldLabel>
            <select className={inputClass} value={selected} onChange={(e) => setSelected(e.target.value)}>
              <option value="">Elige una persona del staff</option>
              {available.map((m) => (
                <option key={m.userId} value={m.userId}>
                  {m.fullName}
                </option>
              ))}
            </select>
          </label>
          <Button variant="secondary" disabled={!selected} onClick={() => void add()}>
            Dar permiso
          </Button>
        </div>
      )}
      {canEdit && !full && available.length === 0 && (
        <p className="text-sm text-[var(--ax-muted)]">
          {members.length === 0 ? 'Para nombrar un tesorero, primero asigna el rol de staff a una persona del equipo.' : 'Todo el staff del equipo ya es tesorero.'}
        </p>
      )}
      {canEdit && full && <LockedFeature label={`Tu plan permite ${limit} ${limit === 1 ? 'tesorero' : 'tesoreros'}`} />}
      {error && (
        <Notice tone="danger" icon={Info}>
          {error}
        </Notice>
      )}
    </Card>
  )
}

// Mi perfil · Roles: permisos de edición por evento (desde Pro).
