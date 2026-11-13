import type { LegacytournamentknockoutbracketVm } from '../../_hooks/legacy-tournament-knockout-bracket-vm';

export function LegacytournamentknockoutbracketBlock2({ vm }: { vm: LegacytournamentknockoutbracketVm }) {
  const { canManage, footballEight, forcedMode, stages, message, setGenerationMode, generationMode, manualPairings, courtsCount, generateManualBracket, champion, selectedDivisionTeams, updateManualPairing } = vm
  return (
    <>
      {footballEight && canManage && !stages.length && (
              <section className="mt-6 rounded-lg border border-[#31556b] bg-[#07131e] p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#b4ff45]">
                      Configuración de la llave
                    </p>
                    <p className="mt-1 text-sm text-slate-400">
                      Elige si los cruces se ordenan automáticamente o se registran manualmente.
                    </p>
                  </div>
                  {!forcedMode && <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setGenerationMode('automatic')}
                      className={generationMode === 'automatic'
                        ? 'rounded-lg bg-[#b4ff45] px-3 py-2 text-sm font-bold text-[#07131e]'
                        : 'rounded-lg border border-[#31556b] px-3 py-2 text-sm font-bold text-slate-300'}
                    >
                      Automática
                    </button>
                    <button
                      type="button"
                      onClick={() => setGenerationMode('manual')}
                      className={generationMode === 'manual'
                        ? 'rounded-lg bg-[#b4ff45] px-3 py-2 text-sm font-bold text-[#07131e]'
                        : 'rounded-lg border border-[#31556b] px-3 py-2 text-sm font-bold text-slate-300'}
                    >
                      Manual
                    </button>
                  </div>}
                </div>
                {generationMode === 'manual' && (
                  <div className="mt-5 space-y-3">
                    <p className="text-sm font-bold text-[#dfffba]">
                      Octavos de final · 8 cruces{courtsCount > 1 ? ` · ${courtsCount} canchas` : ''}
                    </p>
                    {manualPairings.map((pairing, index) => (
                      <div
                        key={`manual-pairing-${index}`}
                        className="grid gap-2 rounded-lg border border-white/10 p-3
                          lg:grid-cols-[auto_1fr_1fr_150px_130px] lg:items-center"
                      >
                        <span className="text-xs font-bold uppercase text-slate-500">
                          Cruce {index + 1}
                        </span>
                        <select
                          value={pairing.localTeamId}
                          onChange={(event) => updateManualPairing(
                            index,
                            'localTeamId',
                            event.target.value,
                          )}
                          className="rounded border border-[#31556b] bg-[#0b1d2c] px-2 py-2 text-sm"
                        >
                          <option value="">Equipo local</option>
                          {selectedDivisionTeams.map((team) => (
                            <option key={`manual-local-${index}-${team.id}`} value={team.id}>
                              {team.name}
                            </option>
                          ))}
                        </select>
                        <select
                          value={pairing.visitorTeamId}
                          onChange={(event) => updateManualPairing(
                            index,
                            'visitorTeamId',
                            event.target.value,
                          )}
                          className="rounded border border-[#31556b] bg-[#0b1d2c] px-2 py-2 text-sm"
                        >
                          <option value="">Equipo visitante</option>
                          {selectedDivisionTeams.map((team) => (
                            <option key={`manual-visitor-${index}-${team.id}`} value={team.id}>
                              {team.name}
                            </option>
                          ))}
                        </select>
                        <input
                          type="time"
                          value={pairing.scheduledTime}
                          onChange={(event) => updateManualPairing(
                            index,
                            'scheduledTime',
                            event.target.value,
                          )}
                          className="rounded border border-[#31556b] bg-[#0b1d2c] px-2 py-2 text-sm"
                        />
                        {courtsCount > 1 && <select
                          value={pairing.courtNumber}
                          onChange={(event) => updateManualPairing(
                            index,
                            'courtNumber',
                            event.target.value,
                          )}
                          className="rounded border border-[#31556b] bg-[#0b1d2c] px-2 py-2 text-sm"
                        >
                          <option value="">Cancha</option>
                          {Array.from({ length: courtsCount }, (_, courtIndex) => courtIndex + 1)
                            .map((court) => (
                              <option key={`manual-court-${index}-${court}`} value={court}>
                                Cancha {court}
                              </option>
                            ))}
                        </select>}
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={() => void generateManualBracket()}
                      className="rounded-lg bg-[#b4ff45] px-4 py-2 font-bold text-[#07131e]"
                    >
                      Generar llave manualmente
                    </button>
                  </div>
                )}
              </section>
            )}
      {message && <p className="mt-4 rounded-lg border border-[#b4ff45]/40 p-3 text-sm text-[#b4ff45]">{message}</p>}
      {champion && <p className="mt-4 rounded-lg border border-[#b4ff45] bg-[#b4ff45]/10 p-4 font-bold text-[#b4ff45]">Campeón: {champion.name}</p>}
    </>
  )
}
