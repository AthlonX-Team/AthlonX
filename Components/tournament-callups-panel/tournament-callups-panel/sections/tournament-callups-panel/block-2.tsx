import { StyledSelect } from '../../../../styled-select';
import { CallupEditorWithPickerV2 } from '../../../callup-editor-with-picker-v2';
import { CountdownCard } from '../../../countdown-card';
import { OwnerDeadlineManager } from '../../../owner-deadline-manager';
import { ReadOnlyCallups } from '../../../read-only-callups';
import { displayStatus, formatFixtureDate } from '../../../utils';
import type { TournamentcallupspanelVm } from '../../_hooks/tournament-callups-panel-vm';

export function TournamentcallupspanelBlock2({ vm }: { vm: TournamentcallupspanelVm }) {
  const { isOwner, managedTeamId, fixtureDates, rule, callups, selectedDateNumber, setSelectedDateNumber, setSelectedTeamId, setSelectedDivisionId, selectedPlayerIds, setSelectedPlayerIds, playerShirtNumbers, setPlayerShirtNumbers, inactivePlayerId, setInactivePlayerId, saving, deadlineDraft, setDeadlineDraft, deadlineSaving, setEditingList, canManageTournament, viewOnly, canManageDeadline, selectedFixture, visibleTeams, selectedTeam, selectedCallup, fixtureDeadline, eligiblePlayers, canEditSelection, canSubmit, canMarkInactive, requestSelectionChange, printCurrentList, saveCallup, saveDeadline, markInactive, reopenCallup } = vm
  return (
    <>
      {!fixtureDates.length ? (
              <div className="rounded-[5px] border border-dashed border-[#31556b] p-6 text-sm text-slate-400">
                Primero genera el fixture para poder consultar las convocatorias.
              </div>
            ) : canManageDeadline ? (
              <OwnerDeadlineManager
                fixtureDates={fixtureDates}
                selectedFixture={selectedFixture}
                selectedDateNumber={selectedDateNumber}
                setSelectedDateNumber={setSelectedDateNumber}
                deadline={fixtureDeadline}
                deadlineDraft={deadlineDraft}
                setDeadlineDraft={setDeadlineDraft}
                saving={deadlineSaving}
                onSave={saveDeadline}
              />
            ) : viewOnly ? (
              <ReadOnlyCallups
                fixtureDates={fixtureDates}
                selectedFixture={selectedFixture}
                selectedDateNumber={selectedDateNumber}
                setSelectedDateNumber={setSelectedDateNumber}
                deadline={fixtureDeadline}
              />
            ) : (
              <>
                <p className="rounded-[5px] border border-[#31556b] bg-[#07131e] p-4 text-sm text-slate-300">
                  Una vez que termine el tiempo de convocatorias configurado por el organizador, las listas se bloquearán automáticamente.
                </p>
                <CountdownCard deadline={fixtureDeadline} />
                <div className="rounded-[5px] border border-[#29485d] bg-[#07131e] p-4 sm:p-6">
                  <div>
                    <StyledSelect
                      label="Fecha o jornada"
                      value={String(selectedFixture?.dateNumber || '')}
                      onChange={(value) => requestSelectionChange({ kind: 'date', value })}
                      options={fixtureDates.map((fixture) => ({
                        value: String(fixture.dateNumber),
                        label: formatFixtureDate(fixture),
                      }))}
                    />
                    {managedTeamId && (
                      <StyledSelect
                        label="División"
                        value={selectedTeam?.division_id || ''}
                        onChange={(value) => requestSelectionChange({ kind: 'division', value })}
                        options={visibleTeams
                          .filter((team, index, list) => list.findIndex((item) => item.division_id === team.division_id) === index)
                          .map((team) => ({ value: team.division_id, label: team.division_name }))}
                        className="mt-4"
                      />
                    )}
                    <div className="mt-4 rounded-[5px] border border-white/10 p-3 text-sm text-slate-400">
                      La lista se aplicará a todos los partidos de la Fecha {selectedFixture?.dateNumber || ''}.
                    </div>
                    {!managedTeamId && (
                      <div className="mt-5 space-y-2">
                        {visibleTeams.map((team) => {
                          const callup = callups.find(
                            (item) =>
                              item.fixture_id === selectedFixture?.fixtureId &&
                              item.team_id === team.id &&
                              item.division_id === team.division_id,
                          )
                          const status = displayStatus(callup)
      
                          return (
                            <button
                              type="button"
                              key={`${team.id}-${team.division_id}`}
                              onClick={() => {
                                setSelectedTeamId(team.id)
                                setSelectedDivisionId(team.division_id)
                              }}
                              className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-[5px] border p-3 text-left ${
                                selectedTeam?.id === team.id && selectedTeam?.division_id === team.division_id
                                  ? 'border-[#b4ff45] bg-[#b4ff45]/10'
                                  : 'border-[#29485d]'
                              }`}
                            >
                              <span className="min-w-0">
                                <span className="block truncate font-bold">{team.name}</span>
                                <span className="mt-1 block text-xs text-slate-500">{team.division_name}</span>
                              </span>
                              <span
                                className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-bold uppercase ${
                                  status === 'Bloqueada'
                                    ? 'bg-red-400/10 text-red-200'
                                    : 'bg-[#b4ff45]/10 text-[#dfffba]'
                                }`}
                              >
                                {status}
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    )}
                    {!visibleTeams.length && (
                      <p className="mt-5 text-sm text-slate-500">No tienes equipos gestionables en esta fecha.</p>
                    )}
                  </div>
                  <div className="mt-6 border-t border-white/10 pt-6"><CallupEditorWithPickerV2
                    selectedTeam={selectedTeam}
                    selectedFixture={selectedFixture}
                    eligiblePlayers={eligiblePlayers}
                    selectedPlayerIds={selectedPlayerIds}
                    setSelectedPlayerIds={setSelectedPlayerIds}
                     playerShirtNumbers={playerShirtNumbers}
                     setPlayerShirtNumbers={setPlayerShirtNumbers}
                    inactivePlayerId={inactivePlayerId}
                    setInactivePlayerId={setInactivePlayerId}
                    selectedCallup={selectedCallup}
                    deadline={fixtureDeadline}
                    rule={rule}
                    canEditSelection={canEditSelection}
                    canMarkInactive={canMarkInactive}
                    isOwner={canManageTournament}
                    saving={saving}
                    onSaveDraft={() => void saveCallup(false)}
                    allowSubmit={canSubmit}
                    onBeginEdit={() => setEditingList(true)}
                    onSubmit={() => void saveCallup(true)}
                    onMarkInactive={() => void markInactive()}
                    onReopen={() => void reopenCallup()}
                    onPrint={printCurrentList}
                  /></div>
                </div>
              </>
            )}
    </>
  )
}
