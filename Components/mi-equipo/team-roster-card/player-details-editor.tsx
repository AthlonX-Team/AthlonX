'use client'

import { AlertTriangle, Check, X } from 'lucide-react'
import { useState } from 'react'
import { supabase } from '../../../lib/supabase'
import { Button, FieldLabel, Notice, Select, cx, inputClass } from '../ui'
import { RosterPlayer } from '../use-team-roster/types'

export function PlayerDetailsEditor({
  teamId,
  player,
  positions,
  onClose,
  onSaved,
}: {
  teamId: string
  player: RosterPlayer
  positions: string[]
  onClose: () => void
  onSaved: (message: string) => Promise<void>
}) {
  const [number, setNumber] = useState(player.shirtNumber === null ? '' : String(player.shirtNumber))
  const [position, setPosition] = useState(player.position || '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const parsed = number.trim() === '' ? null : Number(number)
  const invalid = parsed !== null && (!Number.isInteger(parsed) || parsed < 0 || parsed > 99)
  const changed = parsed !== player.shirtNumber || (position || null) !== (player.position || null)
  const options = [{ value: '', label: 'Sin asignar' }, ...[...new Set([...positions, ...(player.position ? [player.position] : [])])].map((item) => ({ value: item, label: item }))]

  async function save() {
    if (!supabase || !player.playerId || invalid) return
    setSaving(true)
    setError('')
    const { error: rpcError } = await supabase.rpc('set_team_player_details', { p_team_id: teamId, p_player_id: player.playerId, p_shirt_number: parsed, p_position: position || null })
    setSaving(false)
    if (rpcError) {
      const missing = rpcError.code === 'PGRST202' || /set_team_player_details/i.test(rpcError.message)
      setError(missing ? 'Falta aplicar supabase/team-player-details-migration.sql en Supabase para poder editar dorsales.' : rpcError.message)
      return
    }
    await onSaved(parsed === null ? `${player.fullName} quedó sin dorsal.` : `${player.fullName} ahora lleva el dorsal ${parsed}.`)
  }

  return (
    <div className="ax-drop-in mt-2 space-y-3 rounded-[14px] border border-[var(--ax-line-strong)] bg-[var(--ax-surface-sunken)] p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-[var(--ax-text)]">Dorsal y posición de {player.fullName}</p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[var(--ax-muted)] hover:bg-[var(--ax-hover)] hover:text-[var(--ax-text)]"
        >
          <X size={16} />
        </button>
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          void save()
        }}
        className="grid gap-3 sm:grid-cols-[110px_minmax(0,1fr)_auto] sm:items-end"
      >
        <label className="block">
          <FieldLabel>Dorsal</FieldLabel>
          <input
            autoFocus
            type="number"
            inputMode="numeric"
            min={0}
            max={99}
            step={1}
            value={number}
            onChange={(event) => setNumber(event.target.value.slice(0, 2))}
            placeholder="0–99"
            aria-invalid={invalid}
            className={cx(
              inputClass,
              'tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none',
              invalid && 'border-[var(--ax-danger-line)]'
            )}
          />
        </label>
        {options.length > 1 ? (
          <Select label="Posición" value={position} onChange={setPosition} options={options} />
        ) : (
          <label className="block min-w-0">
            <FieldLabel>Posición</FieldLabel>
            <input value={position} onChange={(event) => setPosition(event.target.value)} placeholder="Ej. Delantero" className={inputClass} />
          </label>
        )}
        <Button type="submit" variant="primary" icon={Check} disabled={!changed || invalid || saving}>
          {saving ? 'Guardando…' : 'Guardar'}
        </Button>
      </form>
      {invalid && <p className="text-[13px] text-[var(--ax-danger-text)]">El dorsal debe ser un número entero entre 0 y 99.</p>}
      {error && (
        <Notice tone="danger" icon={AlertTriangle}>
          {error}
        </Notice>
      )}
    </div>
  )
}
