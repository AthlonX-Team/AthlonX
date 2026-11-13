'use client'

import { UserPlus } from 'lucide-react'
import { DivisionInviteForm } from '../../../division-invite-form'
import { DivisionPlayers } from '../../../division-players'
import { DivisionStaff } from '../../../division-staff'
import type { TeamdivisionsettingsVm } from '../hooks/team-division-settings-vm'

// Plantilla de jugadores y cuerpo técnico de la división seleccionada.
export function DivisionDetail({ vm }: { vm: TeamdivisionsettingsVm }) {
  const {
    teamId,
    canManageDivisions,
    members,
    editing,
    showPlayerForm,
    showStaffForm,
    actionKey,
    rosterActionsEnabled,
    loadData,
    removeLegacyPlayer,
    removeMember,
    editStaff,
    toggleInviteForm,
    selectedDivision,
    divisionPlayers,
  } = vm
  if (!selectedDivision) return null
  const { legacyPlayers, invitedPlayers, staff } = divisionPlayers(selectedDivision.id)
  const isNew = selectedDivision.id.startsWith('new-')
  return (
    <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(260px,.8fr)]">
      <section className="min-w-0 rounded-2xl border border-[#1f4057] bg-[#07131e] p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-display text-2xl uppercase leading-none">Plantilla de jugadores</p>
            <h3 className="mt-1 font-display text-2xl uppercase text-slate-200">{selectedDivision.name}</h3>
          </div>
          {rosterActionsEnabled && (
            <button
              type="button"
              onClick={() => toggleInviteForm('player')}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#b4ff45] px-3 py-1.5 text-xs font-bold text-[#07131e]"
            >
              <UserPlus size={14} />
              Añadir
            </button>
          )}
        </div>
        {rosterActionsEnabled && showPlayerForm && !isNew && (
          <DivisionInviteForm teamId={teamId} divisionId={selectedDivision.id} members={members} role="atleta" onSent={() => void loadData(selectedDivision.name)} />
        )}
        {isNew ? (
          <p className="mt-5 rounded-xl border border-dashed border-[#31556b] p-4 text-sm text-slate-400">Guarda la división para habilitar su plantilla.</p>
        ) : (
          <DivisionPlayers
            editing={rosterActionsEnabled}
            legacyPlayers={legacyPlayers}
            invitedPlayers={invitedPlayers}
            actionKey={actionKey}
            onRemoveLegacy={(playerId) => void removeLegacyPlayer(playerId)}
            onRemoveMember={(member) => void removeMember(member)}
          />
        )}
      </section>
      <section className="rounded-2xl border border-[#1f4057] bg-[#07131e] p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-display text-2xl uppercase leading-none">Cuerpo técnico</p>
            <h3 className="mt-1 font-display text-2xl uppercase text-slate-200">{selectedDivision.name}</h3>
          </div>
          {editing && canManageDivisions && (
            <button
              type="button"
              onClick={() => toggleInviteForm('staff')}
              className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#b4ff45] px-3 py-1.5 text-xs font-bold text-[#07131e]"
            >
              <UserPlus size={14} />
              Añadir
            </button>
          )}
        </div>
        {editing && canManageDivisions && showStaffForm && !isNew && (
          <DivisionInviteForm teamId={teamId} divisionId={selectedDivision.id} members={members} role="entrenador" onSent={() => void loadData(selectedDivision.name)} />
        )}
        {isNew ? (
          <p className="mt-5 rounded-xl border border-dashed border-[#31556b] p-4 text-sm text-slate-400">Guarda la división para añadir cuerpo técnico.</p>
        ) : (
          <DivisionStaff
            editing={editing && canManageDivisions}
            staff={staff}
            actionKey={actionKey}
            onEdit={editStaff}
            onRemove={(member) => void removeMember(member)}
          />
        )}
      </section>
    </div>
  )
}
