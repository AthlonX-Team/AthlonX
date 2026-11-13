import { StyledSelect } from '../../../../../../Components/styled-select'
import type { FixturesVm } from '../../_hooks/fixtures-vm'

export function FixturesAdminControls({ vm }: { vm: FixturesVm }) {
  const {
    addManualMatch,
    busy,
    canManage,
    divisionTeams,
    divisions,
    fixtureMatches,
    generateAutomatic,
    lockedDates,
    manualDate,
    manualLocal,
    manualTime,
    manualVisitor,
    matchesPerDate,
    mode,
    selectedDivision,
    setManualDate,
    setManualLocal,
    setManualTime,
    setManualVisitor,
    setMatchesPerDate,
    setMode,
    setSelectedDivision,
    setTotalDates,
    totalDates,
  } = vm
  return (
    <>
      {canManage && (
        <>
          <div className="mt-6 flex gap-2 rounded-xl bg-slate-100 p-1">
            <button type="button" onClick={() => setMode('automatic')} className={`flex-1 rounded-lg px-4 py-3 font-bold ${mode === 'automatic' ? 'bg-[#081522] text-white' : 'text-slate-500'}`}>
              Generación automática
            </button>
            <button type="button" onClick={() => setMode('manual')} className={`flex-1 rounded-lg px-4 py-3 font-bold ${mode === 'manual' ? 'bg-[#081522] text-white' : 'text-slate-500'}`}>
              Configuración manual
            </button>
          </div>

          {mode === 'automatic' ? (
            <div className="mt-5 rounded-xl border border-slate-200 p-4">
              <h3 className="font-bold">Todos contra todos</h3>
              <p className="mt-1 text-sm text-slate-500">
                Los equipos se enfrentan dentro de su división. El sistema prioriza un partido de descanso entre apariciones y repite cruces únicamente cuando es necesario para completar la cantidad
                exacta indicada.
              </p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label>
                  <span className="mb-1 block text-sm font-semibold">Cantidad de fechas</span>
                  <input type="number" min="1" value={totalDates} onChange={(event) => setTotalDates(event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-3" />
                </label>
                <label>
                  <span className="mb-1 block text-sm font-semibold">Partidos por fecha</span>
                  <input type="number" min="1" value={matchesPerDate} onChange={(event) => setMatchesPerDate(event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-3" />
                </label>
              </div>
              <button
                type="button"
                disabled={busy || fixtureMatches.length > 0}
                onClick={generateAutomatic}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#B4FF45] px-4 py-3 font-bold disabled:cursor-not-allowed disabled:opacity-50"
              >
                Generar fixture automático
              </button>
            </div>
          ) : (
            <div id="manual-fixture-form" className="mt-5 rounded-xl border border-slate-200 p-4">
              <h3 className="font-bold">Nuevo partido manual</h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <label>
                  <span className="mb-1 block text-sm font-semibold">Fecha</span>
                  <input type="number" min="1" value={manualDate} onChange={(event) => setManualDate(event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-3" />
                </label>
                <StyledSelect label="División" value={selectedDivision} onChange={setSelectedDivision} options={divisions.map((division) => ({ value: division, label: division }))} />
                <StyledSelect
                  label="Equipo local"
                  value={manualLocal}
                  onChange={setManualLocal}
                  options={[{ value: '', label: 'Seleccionar' }, ...divisionTeams.map((team) => ({ value: team.id || '', label: team.name }))]}
                />
                <StyledSelect
                  label="Equipo visitante"
                  value={manualVisitor}
                  onChange={setManualVisitor}
                  options={[{ value: '', label: 'Seleccionar' }, ...divisionTeams.map((team) => ({ value: team.id || '', label: team.name }))]}
                />
                <label>
                  <span className="mb-1 block text-sm font-semibold">Horario</span>
                  <input type="time" value={manualTime} onChange={(event) => setManualTime(event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-3" />
                </label>
              </div>
              <button type="button" disabled={busy || lockedDates.has(Number(manualDate))} onClick={addManualMatch} className="mt-4 rounded-lg bg-[#B4FF45] px-4 py-3 font-bold disabled:opacity-50">
                Agregar partido
              </button>
            </div>
          )}
        </>
      )}
    </>
  )
}
