'use client'

import { Search, X } from 'lucide-react'
import { Button } from '../../../mi-equipo/ui'
import { StyledSelect } from '../../../styled-select'
import { TeamCrest } from '../team-crest'
import { AvailableTeam, Division } from '../types'

// Panel para invitar equipos registrados a un torneo oficial, con búsqueda y división.
export function TournamentInvitePanel({
  allDivisions,
  invitable,
  inviteQuery,
  inviteDivisionId,
  onQueryChange,
  onDivisionChange,
  onAddTeam,
  onClose,
}: {
  allDivisions: Division[]
  invitable: AvailableTeam[]
  inviteQuery: string
  inviteDivisionId: string
  onQueryChange: (value: string) => void
  onDivisionChange: (value: string) => void
  onAddTeam: (teamId: string, divisionId: string) => void
  onClose: () => void
}) {
  return (
    <section className="ax-drop-in rounded-[20px] border border-[var(--ax-accent-line)] bg-[var(--ax-surface)] p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-2xl uppercase leading-none tracking-[.02em] text-[var(--ax-text)]">Invitar equipos</h3>
          <p className="mt-2 text-[13px] text-[var(--ax-muted)]">Torneo oficial: solo equipos registrados en AthlonX. Reciben la invitación en sus notificaciones.</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-[10px] px-2 text-[13px] font-bold text-[var(--ax-muted)] transition hover:text-[var(--ax-text)]"
        >
          <X size={15} />
          Cerrar
        </button>
      </div>
      <div className="mt-5 grid gap-3 md:grid-cols-[1fr_220px] md:items-end">
        <div className="relative">
          <Search size={16} className="pointer-events-none absolute left-3 top-3 text-[var(--ax-muted)]" />
          <input value={inviteQuery} onChange={(event) => onQueryChange(event.target.value)} placeholder="Nombre o código del equipo" className={`${axField} h-10 w-full pl-9`} />
        </div>
        <StyledSelect
          label="División"
          value={inviteDivisionId}
          onChange={onDivisionChange}
          options={[{ value: '', label: 'Seleccionar división' }, ...allDivisions.map((division) => ({ value: division.id, label: division.name }))]}
          required
        />
      </div>
      {inviteQuery && (
        <div className="mt-4 divide-y divide-[var(--ax-line)] rounded-[14px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)]">
          {invitable.map((team) => (
            <div key={team.id} className="flex items-center gap-3 px-4 py-3">
              <TeamCrest name={team.name} size={32} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[var(--ax-text)]">{team.name}</p>
                <p className="mt-0.5 text-xs text-[var(--ax-muted)]">{team.athlonx_code || team.handle || ''}</p>
              </div>
              <Button
                size="sm"
                variant="ghost"
                disabled={!inviteDivisionId}
                onClick={() => {
                  onAddTeam(team.id, inviteDivisionId)
                  onQueryChange('')
                }}
              >
                Invitar
              </Button>
            </div>
          ))}
          {!invitable.length && (
            <p className="px-4 py-4 text-sm text-[var(--ax-muted)]">{inviteDivisionId ? 'No se encontraron equipos compatibles.' : 'Selecciona una división para ver equipos compatibles.'}</p>
          )}
        </div>
      )}
    </section>
  )
}

export const axField = 'rounded-[10px] border border-[var(--ax-line)] bg-[var(--ax-surface-raised)] px-3 py-2.5 text-sm text-[var(--ax-text)] outline-none focus:border-[var(--ax-accent-text)]'
