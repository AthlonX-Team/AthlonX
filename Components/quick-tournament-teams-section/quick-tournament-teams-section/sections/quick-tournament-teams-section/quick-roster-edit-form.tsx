import { useState, type FormEvent, type ReactNode } from 'react'
import { Button } from '../../../../mi-equipo/ui'
import type { QuickPlayerValues, QuickTeamValues, RosterEntry, TournamentTeam } from '../../../types'
import { QuickPlayerFields, QuickTeamFields } from './quick-roster-fields'

type EditFormProps = {
  onClose: () => void
}

function QuickRosterEditForm({ label, onSave, onClose, children }: EditFormProps & {
  label: string
  onSave: () => Promise<string | null>
  children: (saving: boolean) => ReactNode
}) {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return
    setSaving(true)
    setError('')
    try {
      const problem = await onSave()
      if (problem) setError(problem)
      else onClose()
    } catch {
      setError('No se pudo guardar el cambio. Inténtalo de nuevo.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form aria-label={label} onSubmit={submit} className="rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] p-4">
      <fieldset disabled={saving} className="min-w-0 space-y-4">
        <legend className="mb-2 text-sm font-semibold text-[var(--ax-text)]">{label}</legend>
        {children(saving)}
        {error && <p role="alert" className="text-sm text-[var(--ax-danger-text)]">{error}</p>}
        <div className="flex flex-wrap justify-end gap-2 border-t border-[var(--ax-line)] pt-3">
          <Button variant="ghost" size="sm" onClick={onClose}>Cancelar</Button>
          <Button variant="primary" size="sm" type="submit">{saving ? 'Guardando…' : 'Guardar cambios'}</Button>
        </div>
      </fieldset>
    </form>
  )
}

export function QuickTeamEditForm({ team, tournamentId, onSave, onClose }: EditFormProps & {
  team: TournamentTeam
  tournamentId: string
  onSave: (values: QuickTeamValues) => Promise<string | null>
}) {
  const [values, setValues] = useState({ name: team.name, phone: team.contact_phone ?? '', logoUrl: team.logo_url ?? '' })
  return (
    <QuickRosterEditForm label="Editar equipo" onClose={onClose} onSave={() => onSave(values)}>
      {(saving) => <QuickTeamFields tournamentId={tournamentId} values={values} onChange={(field, value) => setValues((current) => ({ ...current, [field]: value }))} disabled={saving} />}
    </QuickRosterEditForm>
  )
}

export function QuickPlayerEditForm({ player, positionOptions, onSave, onClose }: EditFormProps & {
  player: RosterEntry
  positionOptions: string[]
  onSave: (values: QuickPlayerValues) => Promise<string | null>
}) {
  const [values, setValues] = useState({ name: player.full_name, shirtNumber: String(player.shirt_number ?? ''), position: player.position ?? '' })
  return (
    <QuickRosterEditForm label="Editar jugador" onClose={onClose} onSave={() => onSave(values)}>
      {(saving) => <QuickPlayerFields values={values} onChange={setValues} positionOptions={positionOptions} disabled={saving} />}
    </QuickRosterEditForm>
  )
}
