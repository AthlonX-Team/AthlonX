'use client'

import { FieldLabel, inputClass, Button } from '../../../../../../Components/mi-equipo/ui'
import type { MatchHighlightVm } from '../_hooks/match-highlight-vm'
import type { Match } from '../_lib/types'

// Tanda de penales: el botón del fútbol por llave y el formulario de baloncesto y el resto de disciplinas.
export function MatchShootoutControls({ vm, match, canManage }: { vm: MatchHighlightVm; match: Match; canManage: boolean }) {
  const { loadedRules, isFootballKnockout, inShootout, live, showShootout, setShowShootout, shootoutDraft, setShootoutDraft, registerShootout, saving } = vm
  return (
    <>
    {canManage && loadedRules?.penalty_shootout_allowed && match.is_paused && isFootballKnockout && inShootout && live && (
      <div className="mt-4 flex justify-center">
        <Button variant="accent" onClick={() => setShowShootout((current) => !current)}>
          {showShootout ? 'Ocultar tanda de penales' : 'Registrar tanda de penales'}
        </Button>
      </div>
    )}
    {canManage && loadedRules?.penalty_shootout_allowed && match.is_paused && !isFootballKnockout && (String(match.period) === 'second_half' || String(match.period) === 'extra_second_half') && (
      <div className="mx-auto mt-4 max-w-lg">
        {shootoutDraft ? (
          <form
            onSubmit={(formEvent) => {
              formEvent.preventDefault()
              void registerShootout()
            }}
            className="ax-drop-in grid grid-cols-2 gap-2 rounded-[12px] border border-[var(--ax-line-strong)] p-3 sm:grid-cols-[1fr_1fr_auto]"
          >
            <label>
              <FieldLabel>{match.local_team_name}</FieldLabel>
              <input
                type="number"
                min="0"
                inputMode="numeric"
                required
                value={shootoutDraft.local}
                onChange={(changeEvent) => setShootoutDraft({ ...shootoutDraft, local: changeEvent.target.value })}
                className={inputClass}
              />
            </label>
            <label>
              <FieldLabel>{match.visitor_team_name}</FieldLabel>
              <input
                type="number"
                min="0"
                inputMode="numeric"
                required
                value={shootoutDraft.visitor}
                onChange={(changeEvent) => setShootoutDraft({ ...shootoutDraft, visitor: changeEvent.target.value })}
                className={inputClass}
              />
            </label>
            <div className="col-span-2 flex items-end justify-end gap-2 sm:col-span-1">
              <Button variant="ghost" onClick={() => setShootoutDraft(null)}>
                Cancelar
              </Button>
              <Button type="submit" variant="primary" disabled={saving}>
                Guardar tanda
              </Button>
            </div>
          </form>
        ) : (
          <div className="flex justify-center">
            <Button variant="accent" onClick={() => setShootoutDraft({ local: '0', visitor: '0' })}>
              Registrar tanda de penales
            </Button>
          </div>
        )}
      </div>
    )}
    </>
  )
}
